/*---
id: TC39
guid: ef4d9bac-25b3-4684-b60e-bee1f0a2a42e
verifies: [067c8e9f-4665-4a32-b19b-d8b5a6698db3]
---*/
// Change Case of CHG20: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../../13-source/github/workflows/kaal-guides.yml', import.meta.url), 'utf8');

test('GAP1: the head of SHARES is Picked and Packed with the same tool, only when the pull request changes SHARES', () => {
  assert.match(y, /git diff --quiet [^\n]*packages\/kaal-shares/, 'the job asks whether the head differs from the base in SHARES');
  assert.match(y, /packages-tool\.sh pick packages\/kaal-shares/, 'the head SHARES is Picked from the checked-out head, not the base worktree');
  assert.equal((y.match(/packages-tool\.sh pack /g) ?? []).length >= 2, true, 'both Packs go through the one call place, which adds the running tool tarball');
});

test('GAP1: its report is kept on its own, and the base observation is untouched', () => {
  assert.match(y, /name: kaal-shares-head-observer-report/, 'the head report is its own artifact');
  assert.match(y, /name: kaal-shares-observer-report/, 'the base report artifact is still there');
  assert.match(y, /pick "\$RUNNER_TEMP\/base\/packages\/kaal-shares"/, 'the base Pick is unchanged');
});

test('GAP1: kaal-guides is also run against the candidate SHARES, after the base guard, and the evidence is bound to SHA and digest', () => {
  assert.match(y, /name: kaal-guides-candidate-observer-report/, 'the candidate guides run is its own artifact');
  assert.match(y, /kaal-candidate-evidence\.json/, 'the evidence identity is kept');
  assert.match(y, /contentIntegrity/, 'the digest Pack printed is recorded');
  assert.match(y, /pull_request\.head\.sha/, 'the source head SHA is recorded');
  const base = y.search(/verify packages\/kaal-guides > kaal-reports\/kaal-guides\.json/);
  const cand = y.search(/kaal-reports-candidate/);
  assert.ok(base >= 0 && cand > base, 'the base guard runs first and is not replaced');
});

test('GAP1: nothing is skipped, masked or weakened', () => {
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true|--skip|--exclude|--grep/);
});
