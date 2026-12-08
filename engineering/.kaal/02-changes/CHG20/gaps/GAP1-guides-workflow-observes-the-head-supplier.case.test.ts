/*---
id: TC39
guid: ef4d9bac-25b3-4684-b60e-bee1f0a2a42e
verifies: [067c8e9f-4665-4a32-b19b-d8b5a6698db3]
---*/
// Change Case of CHG20: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../wiring/workflows/kaal-guides.yml', import.meta.url), 'utf8');

test('GAP1: the head of SHARES is Picked and Packed with the same tool, only when the pull request changes SHARES', () => {
  assert.match(y, /git diff --quiet [^\n]*packages\/kaal-shares/, 'the job asks whether the head differs from the base in SHARES');
  assert.match(y, /kaal-packages\.mjs pick packages\/kaal-shares/, 'the head SHARES is Picked from the checked-out head, not the base worktree');
  assert.equal((y.match(/--tool-tarball/g) ?? []).length >= 2, true, 'both Packs verify the running PACKAGES tool');
});

test('GAP1: its report is kept on its own, and the base observation is untouched', () => {
  assert.match(y, /name: kaal-shares-head-observer-report/, 'the head report is its own artifact');
  assert.match(y, /name: kaal-shares-observer-report/, 'the base report artifact is still there');
  assert.match(y, /pick "\$RUNNER_TEMP\/base\/packages\/kaal-shares"/, 'the base Pick is unchanged');
});

test('GAP1: nothing is skipped, masked or weakened', () => {
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true|--skip|--exclude|--grep/);
});
