/*---
id: TC13
guid: 8e0c93a4-f79e-4c5b-81df-576d6dd96bd4
verifies: [e763343c-c15d-43cd-91f1-a0baed51ac1f]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult, validatorAvailable } from '../../../11-requirements/test-cases/fixtures/command.mjs';
import { laserSkill, validEvals } from '../../../11-requirements/test-cases/fixtures/laser-skills.mjs';

test('GAP1: a malformed or dangling eval definition fails', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const bad = laserSkill({ 'evals/evals.json': '{not json' });
  assert.equal(lastResult(run(['verify', 'skill', bad]).stdout)?.outcome, 'FAIL');
  const dangling = laserSkill({ 'evals/evals.json': validEvals['evals/evals.json'] });
  assert.equal(lastResult(run(['verify', 'skill', dangling]).stdout)?.outcome, 'FAIL');
});
