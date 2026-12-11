/*---
id: TC14
guid: 3064ff66-7c6d-4dc5-a067-61fb563b57cc
verifies: [88ced230-a9db-4d5c-b0bb-7d25a154d607]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { laserSkill, validEvals } from '../../../11-requirements/test-cases/fixtures/laser-skills.ts';
import { needValidator } from '../../../11-requirements/test-cases/fixtures/validator.ts';

test('GAP2: anything besides evals.json and files/ inside evals/ fails', (context) => {
  if (!needValidator(context)) return;
  const dir = laserSkill({ ...validEvals, 'evals/runs/1/run.json': '{}' });
  assert.equal(lastResult(run(['verify', 'skill', dir]).stdout)?.outcome, 'FAIL');
});
