/*---
id: TC26
guid: 74ba40f2-95ef-4783-9426-c7f5e95a0879
verifies: [8571fdfb-fcbd-4753-b721-667bd495e173]
---*/
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { run, lastResult, validatorAvailable } from './fixtures/command.mjs';
import { laserSkill } from './fixtures/laser-skills.mjs';

// The same valid Skill, placed at `rel` under a fresh root.
const placed = (rel, skill = laserSkill()) => {
  const dir = join(mkdtempSync(join(tmpdir(), 'guides-place-')), rel);
  mkdirSync(dirname(dir), { recursive: true });
  cpSync(skill, dir, { recursive: true });
  return dir;
};
const verdict = (dir) => lastResult(run(['verify', 'skill', dir]).stdout);
const codes = (result) => (result?.diagnostics ?? []).map((d) => d.code);

test('REQ7: a Skill that sits as <place>/skills/<name> is valid in every place', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  for (const place of ['.kaal', '.claude', '.agents']) {
    const result = verdict(placed(`${place}/skills/demo`));
    assert.equal(result?.outcome, 'PASS', place + ' ' + JSON.stringify(result?.diagnostics));
  }
});

test('REQ7: a Skill nested deeper than <place>/skills/<name> is not valid there', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  for (const place of ['.kaal', '.claude', '.agents']) {
    const result = verdict(placed(`${place}/skills/group/demo`));
    assert.equal(result?.outcome, 'FAIL', place);
    assert.ok(codes(result).includes('PLACE_LAYOUT'), place + ' ' + JSON.stringify(codes(result)));
  }
});

test('REQ7: outside a place only the general rules apply, and copies are never compared', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  assert.equal(verdict(placed('dist/skills/group/demo'))?.outcome, 'PASS', 'no place, no place rule');
  const other = laserSkill({ 'references/extra.md': '# extra\n' });
  const a = verdict(placed('.agents/skills/demo'));
  const b = verdict(placed('.claude/skills/demo', other));
  assert.equal(a?.outcome, 'PASS');
  assert.equal(b?.outcome, 'PASS', 'a copy that differs from another place is still valid in its own');
});
