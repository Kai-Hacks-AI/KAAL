/*---
id: TC44
guid: e0a35c71-4b92-4f68-9d1c-27b8f6403a5e
verifies: [92c4f7a8-1e36-4d0b-b5a9-6f13e8d27c40]
---*/
// Change Case of CHG25: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../wiring/workflows/kaal-hosts.yml', import.meta.url), 'utf8');

test('GAP1: the rows of the layout exist', () => {
  assert.match(y, /^name: KAAL hosts$/m);
  assert.match(y, /name: identify hosts change$/m);
  assert.match(y, /name: verify hosts$/m);
  assert.ok(y.includes('name: verify OS (${{ matrix.host }})'));
  assert.match(y, /name: prepare hosts$/m);
  assert.doesNotMatch(y, /pack hosts/, 'the row verbs are identify, prepare and verify');
  assert.match(y, /name: verify GitHub \(fake\)$/m);
  for (const os of ['ubuntu-latest', 'windows-latest', 'macos-latest']) assert.match(y, new RegExp(os));
  assert.doesNotMatch(y, /paths:/, 'the identify job decides, the trigger has no path filter');
});

test('GAP1: each row runs the Cases that belong to it, chosen from what they declare', () => {
  assert.match(y, /kaal-hosts verify self --abstraction os/, 'the OS rows run the installed self test of the OS Cases');
  assert.match(y, /kaal-hosts verify self --abstraction github/, 'the GitHub row runs the installed GitHub Cases');
  assert.match(y, /upload-artifact@[0-9a-f]{40}/);
  assert.match(y, /download-artifact@[0-9a-f]{40}/, 'the OS rows install the one tarball that was packed');
  assert.doesNotMatch(y, /abstraction: os/, 'the OS rows do not select source Cases');
  assert.match(y, /npm test/, 'the full package test runs on source in verify hosts');
  assert.match(y, /HOSTS_TARGET_GITHUB: fake|HOSTS_TARGET_GITHUB=fake/, 'the fake target is chosen explicitly in verify hosts');
  assert.match(y, /needs: identify-hosts-change|needs: \[?identify/);
  assert.match(y, /if: needs\.[\w-]+\.outputs\.\w+ == 'true'/);
  assert.doesNotMatch(y, /TC\d+|[0-9a-f]{8}-[0-9a-f]{4}-/, 'no Case name or guid is written in');
});

test('GAP1: rows that use the prepared tarball wait for it and fail, never skip or pass, when it failed', () => {
  assert.match(y, /needs: \[?[^\n]*prepare-hosts/, 'the installed rows wait for prepare hosts');
  assert.match(y, /needs\.prepare-hosts\.result/, 'a failed prepare is read, not assumed');
  assert.match(y, /if: always\(\)/, 'a dependent row is not skipped when prepare failed');
});

test('GAP1: a row with no Case or a skipped Case fails; nothing else is used', () => {
  assert.match(y, /skipped/i, 'a skipped Case is a failure');
  assert.doesNotMatch(y, /kaal-tests|kaal-shares|kaal-controls|affected-packages|observer/i);
  assert.match(y, /ref: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/);
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true|secrets\./);
});
