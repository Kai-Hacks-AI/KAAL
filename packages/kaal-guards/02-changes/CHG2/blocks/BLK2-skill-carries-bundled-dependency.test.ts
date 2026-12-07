/*---
id: TC13
guid: c2ae4c8a-c57f-4653-af9f-b1905489e9c5
verifies: [b86e36db-1c11-40d9-b3ed-67af006de784]
---*/
// Block Case in the Change. It observes what the build produced: the SHARES dependency inside the Skill folder, resolvable from the Skill alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pkg } from '../11-requirements/test-cases/support.ts';

test('BLK2: the bundled dependency travels inside the Skill', () => {
  const skill = [join(pkg, 'skills', 'kaal-guards'), join(pkg, 'dist', 'skills', 'kaal-guards')].find((d) => existsSync(d));
  assert.ok(skill, 'the built package holds the Skill');
  assert.ok(existsSync(join(skill, 'node_modules', '@kaihacksai', 'kaal-shares', 'package.json')), 'the bundled SHARES dependency sits inside the Skill');
});
