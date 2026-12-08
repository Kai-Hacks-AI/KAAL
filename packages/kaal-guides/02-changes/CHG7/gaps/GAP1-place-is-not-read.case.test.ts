/*---
id: TC27
guid: 5aefd93c-cfda-40c2-be59-94e9134db531
verifies: [f44869de-cdb2-4ead-b455-d5e7a66b63f0]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { placed, validatorAvailable, verify } from '../../../11-requirements/test-cases/fixtures/place.ts';

test('GAP1: a Skill nested under .agents/skills fails with PLACE_LAYOUT', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const result = verify(placed('.agents/skills/group/demo'));
  assert.equal(result?.outcome, 'FAIL');
  assert.ok((result?.diagnostics ?? []).some((d) => d.code === 'PLACE_LAYOUT'));
});
