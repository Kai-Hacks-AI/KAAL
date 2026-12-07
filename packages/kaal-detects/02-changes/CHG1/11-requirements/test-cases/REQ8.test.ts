/*---
id: TC809
guid: b01c9e38-310f-4f33-b7d0-2fb6ee2fb351
verifies: [e6505da1-7564-4181-a0fc-3e1b78339e02]
---*/
// Target Case, RED until the DO delivers the built Skill and its eval definition. Public layout only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const skill = join(import.meta.dirname, '..', '..', '..', '..', 'skills', 'kaal-detects');

test('REQ8: the Skill conveys Defect scope and evidence and ships an eval', () => {
  assert.ok(existsSync(join(skill, 'SKILL.md')), 'the built Skill exists');
  const text = readFileSync(join(skill, 'SKILL.md'), 'utf8').toLowerCase();
  for (const need of ['declared elements', 'green', 'side', 'regardless']) assert.ok(text.includes(need), 'Skill states: ' + need);
  assert.ok(!/ruleset|merge queue|hotfixing|travels alone/.test(text), 'the Skill names no consumer specific');
  const evals = JSON.parse(readFileSync(join(skill, 'evals', 'evals.json'), 'utf8'));
  const evalText = JSON.stringify(evals).toLowerCase();
  for (const need of ['declared', 'green']) assert.ok(evalText.includes(need), 'an eval prompt covers scope and resolution: ' + need);
});
