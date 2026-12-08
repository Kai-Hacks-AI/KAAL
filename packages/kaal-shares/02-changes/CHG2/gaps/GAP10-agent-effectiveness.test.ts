/*---
id: TC410
guid: b47f6639-65dd-4c44-b014-872c9d724024
verifies: [943a9130-260a-4aaa-bac5-7743216165ea]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { skillDir } from '../../../11-requirements/support-skill.ts';

test('GAP10: the delta exists', () => {
  const dir = skillDir();
  assert.ok(dir && existsSync(join(dir, 'evals', 'evals.json')), 'the built Skill carries its eval definition');
  assert.ok(existsSync(join(import.meta.dirname, '..', '..', '..', '20-learnings', 'rehearsals')), 'a rehearsal is recorded in the repository');
});
