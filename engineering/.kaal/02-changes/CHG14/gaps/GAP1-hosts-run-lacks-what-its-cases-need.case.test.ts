/*---
id: TC31
guid: b4274e9b-5ac1-4b11-97fe-b76405f51427
verifies: [8a97b05e-8dfb-4795-80bc-ad5a7a37b2d5]
---*/
// Change Case of CHG14: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../../13-source/github/workflows/kaal-hosts.yml', import.meta.url), 'utf8');
const at = (re: RegExp) => { const i = y.search(re); assert.ok(i >= 0, String(re) + ' is in the workflow'); return i; };

test('GAP1: SHARES is compiled and installed, kaal-hosts compiled and kaal-shares observed before kaal-hosts is verified', () => {
  const sharesBuild = at(/cd packages\/kaal-shares[^\n]*kaal-packages\/node_modules\/typescript\/bin\/tsc[^\n]*--declaration/);
  const install = at(/npm install[^\n]*--install-links[^\n]*\.\.\/kaal-shares/);
  const hostsBuild = at(/cd packages\/kaal-hosts[^\n]*kaal-packages\/node_modules\/typescript\/bin\/tsc/);
  const shares = at(/verify packages\/kaal-shares/);
  const hosts = at(/verify packages\/kaal-hosts/);
  assert.ok(sharesBuild < install && install < hostsBuild, 'SHARES is built and installed before kaal-hosts is compiled');
  assert.ok(hostsBuild < hosts && shares < hosts, 'compile and observation come before verification');
  assert.match(y, /KAAL_SHARES_REPORT/, 'the report path is handed to the run');
  assert.match(y, /packages\/kaal-hosts\/node_modules\/\.bin/, 'the package commands are on the PATH of the run');
  assert.match(y, /kaal-shares-observer-report/, 'both reports are kept');
});

test('GAP1: nothing is skipped, masked or weakened', () => {
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true|--skip|--exclude|--grep/);
  assert.doesNotMatch(y, /workflow_call|workflow_run|merge_group/);
  assert.match(y, /contents:\s*read/);
});
