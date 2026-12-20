/*---
id: TC34
guid: fd1acff2-5863-46df-85de-69bdb9d2e5ac
verifies: [5f6cac49-45bf-471f-bbcb-141c943c011f]
---*/
// Change Case of CHG17: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../../13-source/github/workflows/kaal-guides.yml', import.meta.url), 'utf8');
const at = (re: RegExp) => { const i = y.search(re); assert.ok(i >= 0, String(re) + ' is in the workflow'); return i; };

test('GAP1: SHARES comes from a Pick and Pack tarball of the base commit, not from a private compile', () => {
  assert.doesNotMatch(y, /typescript\/bin\/tsc|\btsc\b/, 'no compiler is run or chosen in the workflow');
  const pick = at(/kaal-packages\.mjs pick /);
  const pack = at(/kaal-packages\.mjs pack /);
  const install = at(/npm install [^\n]*--no-save[^\n]*--ignore-scripts|npm install [^\n]*--ignore-scripts[^\n]*--no-save/);
  const supplier = at(/verify [^\n]*packages\/kaal-shares/);
  assert.match(y, /BASE_SHA/, 'the base commit is the source of the supplier');
  assert.match(y, /git worktree add/, 'the base commit is read from a detached worktree');
  assert.match(y, /--tool-tarball/, 'Pack verifies the running PACKAGES tool');
  assert.ok(pick < pack && pack < install && install < supplier, 'Pick, Pack, install, then the supplier is observed');
});

test('GAP1: the report that the CHG4 block reads is supplied before the package run', () => {
  const tc7 = at(/verify 24f485bc-13e0-4c6d-81c3-15f39328ab64 packages\/kaal-guides/);
  const guides = at(/verify packages\/kaal-guides/);
  assert.ok(tc7 < guides, 'TC7 is observed before the package is verified');
  assert.match(y, /KAAL_OBSERVER_REPORT/);
  assert.match(y, /kaal-shares\.json[^\n]*tc7|tc7[^\n]*kaal-shares\.json|JSON\.stringify\(\[/, 'the SHARES and TC7 reports are handed over together');
});

test('GAP1: nothing is skipped, masked or weakened', () => {
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true|--skip|--exclude|--grep/);
});

test('GAP1: it holds for both layouts of the tarball: dist is placed only when the tarball holds one', () => {
  assert.match(y, /\[ -d [^\n]*package\/dist \]|test -d [^\n]*package\/dist/, 'the tarball is asked whether it holds dist/, no version is consulted');
  assert.doesNotMatch(y, /0\.0\.1-rc\.0|kaal-shares@/, 'no supplier version is named');
});
