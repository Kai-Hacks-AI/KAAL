/*---
id: TC40
guid: 6b39b4ab-5b79-42bb-afc2-df5417b3cd1e
verifies: [58a5b7c1-3214-4363-9c1c-416f78197f1d]
---*/
// Change Case of CHG21: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../../13-source/github/workflows/kaal-hosts.yml', import.meta.url), 'utf8');

test('GAP1: the three operating systems run the package install, build and test, in the package', () => {
  for (const os of ['ubuntu-latest', 'windows-latest', 'macos-latest']) assert.match(y, new RegExp(os), os + ' is in the matrix');
  assert.match(y, /working-directory: packages\/kaal-hosts|--prefix packages\/kaal-hosts/, 'the steps run in the package');
  assert.match(y, /npm ci --ignore-scripts/);
  assert.match(y, /npm run build/);
  assert.match(y, /npm test/);
});

test('GAP1: nothing but kaal-hosts is used', () => {
  assert.doesNotMatch(y, /kaal-tests|kaal-shares|kaal-packages|kaal-controls|affected-packages/, 'no other package and no selection helper');
  assert.doesNotMatch(y, /upload-artifact|observer/i, 'no Observer report is produced');
});

test('GAP1: the result is bound to the head SHA, triggered by the package path, nothing masked', () => {
  assert.match(y, /ref: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/, 'the pull request head is checked out, not the merge commit');
  assert.match(y, /paths:\s*\n\s*- 'packages\/kaal-hosts\/\*\*'|paths: \['packages\/kaal-hosts\/\*\*'\]/, 'the trigger is the package path');
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true|--skip|--exclude/);
});
