/*---
id: TC413
guid: 319a8516-9441-407d-93a7-5e1b41f35f2f
verifies: [3d9101d3-b10f-41d0-8543-64b01382ef58]
---*/
// Block Case in the Change. RED while CHG2 is not on main; it observes the built package only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { skillDir } from '../11-requirements/test-cases/support.ts';

test('BLK1: the built package carries the Skill and its evals', () => {
  const dir = skillDir();
  assert.ok(dir && existsSync(join(dir, 'SKILL.md')), 'the built Skill exists');
  assert.ok(existsSync(join(dir, 'evals', 'evals.json')), 'its evals folder exists');
});
