/*---
id: TC17
guid: 443eb4dc-b596-4f1b-b3a6-d189a11630c3
verifies: [614ea967-a367-4276-9614-29c6daf4a604]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult } from '../../../11-requirements/test-cases/fixtures/command.mjs';
import { consumer } from '../../../11-requirements/test-cases/fixtures/laser-skills.mjs';

test('GAP4: list skills selects declared locations by label', () => {
  const c = consumer('demo', {}, '# Demo\n', 'skills/demo', { dist: 'dist/skills/demo' });
  const r = run(['list', 'skills', '--label', 'dist'], {}, c.dir);
  assert.deepEqual(lastResult(r.stdout)?.detail?.targets, ['demo@dist']);
});
