/*---
id: TC38
guid: c3e8a17d-6f02-4b95-9d4a-8e1b5c7f2a60
verifies: [9b6f3d2e-5a41-4c8e-b7d0-3e2a1f6c8b95]
---*/
// Change Case of CHG19: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../../13-source/github/workflows/kaal-guides.yml', import.meta.url), 'utf8');

test('GAP2: the placed artifact is not altered: nothing is deleted, renamed or edited after it is placed', () => {
  const place = y.search(/cp -r [^\n]*shares\/package/);
  assert.ok(place >= 0, 'the tarball is placed');
  const next = y.indexOf('- name:', place);
  const placing = y.slice(place, next < 0 ? undefined : next);
  assert.doesNotMatch(placing, /\brm\b|-delete|\bunlink\b|\bsed\b|\bmv\b[^\n]*skills|verifies:/, 'no file of the placed artifact is removed or edited');
});

test('GAP2: the artifact is placed under the package dist, which TESTS does not walk, so no Case is seen twice', () => {
  assert.doesNotMatch(y, /cp -r [^\n]*packages\/kaal-shares\/skills/, 'nothing is placed beside the sources');
});
