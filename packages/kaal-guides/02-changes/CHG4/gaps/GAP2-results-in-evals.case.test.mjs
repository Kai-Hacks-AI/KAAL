/*---
id: TC14
guid: 3064ff66-7c6d-4dc5-a067-61fb563b57cc
verifies: [88ced230-a9db-4d5c-b0bb-7d25a154d607]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult, validatorAvailable } from '../../../11-requirements/test-cases/fixtures/command.mjs';
import { laserSkill, validEvals } from '../../../11-requirements/test-cases/fixtures/laser-skills.mjs';

test('GAP2: anything besides evals.json and files/ inside evals/ fails', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const dir = laserSkill({ ...validEvals, 'evals/runs/1/run.json': '{}' });
  assert.equal(lastResult(run(['verify', 'skill', dir]).stdout)?.outcome, 'FAIL');
});
