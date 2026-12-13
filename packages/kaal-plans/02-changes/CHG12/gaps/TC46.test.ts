/*---
id: TC46
guid: 2cba780e-296c-4b1d-9499-34a4efee5758
verifies: [73f0bd13-07fa-4b69-8440-d1422bdeee1c]
---*/
// Change Case of GAP1: the command sits in the Skill folder and nowhere else.
// RED at PLAN: the command is still at 13-source/scripts (CHG12).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

test('GAP1: SKILL.md and the command share one folder, and the old script folder is gone', () => {
  const skill = join(own, '13-source', 'skills', 'kaal-plans');
  assert.ok(existsSync(join(skill, 'SKILL.md')), 'SKILL.md is in the Skill folder');
  assert.ok(existsSync(join(skill, 'scripts', 'kaal-plans.ts')), 'the command is in the Skill folder');
  assert.ok(!existsSync(join(own, '13-source', 'scripts')), 'no command folder apart from the Skill');
});
