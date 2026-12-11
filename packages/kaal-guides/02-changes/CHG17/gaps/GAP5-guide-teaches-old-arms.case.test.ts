/*---
id: TC69
guid: 30fb118c-7b74-46d5-bcb6-a5bb0c4b8c21
verifies: [f3064018-a9d2-4d3e-9377-0f0aac310e0b]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtSkill } from '../../../11-requirements/test-cases/fixtures/built.ts';

test('GAP5: the shipped eval guide teaches the four arms, outcome tasks, the run snapshot and the latest-run rule', () => {
  const guide = readFileSync(join(builtSkill(), 'references', 'evaluating-skills.md'), 'utf8');
  for (const arm of ['bare', 'agents', 'skill', 'script']) assert.match(guide, new RegExp(`\\b${arm}\\b`), `the guide names the ${arm} arm`);
  assert.match(guide, /definition\.digest/, 'the guide names the run\'s definition digest');
  assert.match(guide, /latest run/i, 'the guide states the latest-run rule');
  assert.match(guide, /higher arm/i, 'the guide says to record a lower arm\'s use of a higher arm\'s capability as a finding');
  assert.match(guide, /outcome/i, 'the guide says tasks state an outcome');
});
