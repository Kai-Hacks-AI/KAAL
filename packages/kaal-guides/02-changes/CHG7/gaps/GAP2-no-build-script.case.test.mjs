/*---
id: TC29
guid: fb070002-e04a-42d2-9fea-d71d78d8c873
verifies: [b57ad6b5-1da2-4a7e-9b70-f4827314956f]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const pkg = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'));

test('GAP2: a build script exists', () => {
  assert.ok(typeof pkg.scripts?.build === 'string' && pkg.scripts.build.length > 0);
});
