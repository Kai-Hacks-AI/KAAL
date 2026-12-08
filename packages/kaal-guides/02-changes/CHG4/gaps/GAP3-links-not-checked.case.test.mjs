/*---
id: TC15
guid: 37bb80f2-beee-4879-8306-0cf5f13130ce
verifies: [76f2feae-7e17-4abc-acb9-8ccb17fbe6e6]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult, validatorAvailable } from '../../../11-requirements/test-cases/fixtures/command.mjs';
import { laserSkill } from '../../../11-requirements/test-cases/fixtures/laser-skills.mjs';

test('GAP3: a broken or escaping relative link fails', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  for (const link of ['references/missing.md', '../outside.md']) {
    const dir = laserSkill({}, `# Demo\n\nSee [it](${link}).\n`);
    assert.equal(lastResult(run(['verify', 'skill', dir]).stdout)?.outcome, 'FAIL', link);
  }
});
