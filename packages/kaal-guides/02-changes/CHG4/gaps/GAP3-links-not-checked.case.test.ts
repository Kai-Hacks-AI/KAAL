/*---
id: TC15
guid: 37bb80f2-beee-4879-8306-0cf5f13130ce
verifies: [76f2feae-7e17-4abc-acb9-8ccb17fbe6e6]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { laserSkill } from '../../../11-requirements/test-cases/fixtures/laser-skills.ts';
import { needValidator } from '../../../11-requirements/test-cases/fixtures/validator.ts';

test('GAP3: a broken or escaping relative link fails', (context) => {
  if (!needValidator(context)) return;
  for (const link of ['references/missing.md', '../outside.md']) {
    const dir = laserSkill({}, `# Demo\n\nSee [it](${link}).\n`);
    assert.equal(lastResult(run(['verify', 'skill', dir]).stdout)?.outcome, 'FAIL', link);
  }
});
