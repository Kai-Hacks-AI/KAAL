/*---
id: TC26
guid: 74ba40f2-95ef-4783-9426-c7f5e95a0879
verifies: [8571fdfb-fcbd-4753-b721-667bd495e173]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { placed, validatorAvailable, verify } from './fixtures/place.ts';

const codes = (result: ReturnType<typeof verify>) => (result?.diagnostics ?? []).map((d) => d.code);

test('REQ7: a Skill that sits as <place>/skills/<name> is valid in every place', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  for (const place of ['.kaal', '.claude', '.agents']) {
    const result = verify(placed(`${place}/skills/demo`));
    assert.equal(result?.outcome, 'PASS', place + ' ' + JSON.stringify(result?.diagnostics));
  }
});

test('REQ7: a Skill nested deeper than <place>/skills/<name> is not valid there', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  for (const place of ['.kaal', '.claude', '.agents']) {
    const result = verify(placed(`${place}/skills/group/demo`));
    assert.equal(result?.outcome, 'FAIL', place);
    assert.ok(codes(result).includes('PLACE_LAYOUT'), place + ' ' + JSON.stringify(codes(result)));
  }
});

test('REQ7: outside a place only the general rules apply, and copies are never compared', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  assert.equal(verify(placed('dist/skills/group/demo'))?.outcome, 'PASS', 'no place, no place rule');
  assert.equal(verify(placed('.agents/skills/demo'))?.outcome, 'PASS');
  assert.equal(verify(placed('.claude/skills/demo', { 'references/extra.md': '# extra\n' }))?.outcome, 'PASS', 'a copy that differs from another place is still valid in its own');
});
