/*---
id: TC27
guid: 5aefd93c-cfda-40c2-be59-94e9134db531
verifies: [f44869de-cdb2-4ead-b455-d5e7a66b63f0]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { run, lastResult, validatorAvailable } from '../../../11-requirements/test-cases/fixtures/command.mjs';
import { laserSkill } from '../../../11-requirements/test-cases/fixtures/laser-skills.mjs';

test('GAP1: a Skill nested under .agents/skills fails with PLACE_LAYOUT', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const dir = join(mkdtempSync(join(tmpdir(), 'guides-place-')), '.agents/skills/group/demo');
  mkdirSync(dirname(dir), { recursive: true });
  cpSync(laserSkill(), dir, { recursive: true });
  const result = lastResult(run(['verify', 'skill', dir]).stdout);
  assert.equal(result?.outcome, 'FAIL');
  assert.ok((result?.diagnostics ?? []).some((d) => d.code === 'PLACE_LAYOUT'));
});
