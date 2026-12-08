/*---
id: TC38
guid: c3e8a17d-6f02-4b95-9d4a-8e1b5c7f2a60
verifies: [9b6f3d2e-5a41-4c8e-b7d0-3e2a1f6c8b95]
---*/
// Change Case of CHG19: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../wiring/workflows/kaal-guides.yml', import.meta.url), 'utf8');

test('GAP2: after skills/ is placed, the compiled twins of Cases are removed from the placed copy', () => {
  const place = y.search(/cp -r [^\n]*package\/skills[^\n]*packages\/kaal-shares\/skills/);
  assert.ok(place >= 0, 'skills/ is placed');
  const rest = y.slice(place);
  assert.match(rest, /verifies:/, 'files that declare `verifies` are found in the placed copy');
  assert.match(rest, /(rm |-delete|unlink)/, 'and removed, so each Case is observed once');
});

test('GAP2: only the placed copy is touched, never a Case of the package', () => {
  assert.doesNotMatch(y, /rm [^\n]*13-source|-delete[^\n]*13-source|rm -rf packages\/kaal-shares(?!\/(skills|dist))/);
});
