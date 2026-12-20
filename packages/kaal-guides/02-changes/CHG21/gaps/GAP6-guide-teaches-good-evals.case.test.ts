/*---
id: TC78
guid: f055aa41-e9b2-449b-b32e-16d3a0329858
verifies: [54195d90-fa12-4318-9407-eb5629003415]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtSkill } from '../../../11-requirements/test-cases/fixtures/built.ts';

test('GAP6: the shipped eval guide teaches where tasks come from, how quality is declared, and what a run keeps', () => {
  const guide = readFileSync(join(builtSkill(), 'references', 'evaluating-skills.md'), 'utf8');
  for (const [what, pattern] of [
    ['tasks are derived from the intent files (10-intent)', /10-intent/],
    ['every task cites the intent it exercises', /intent/i],
    ['the intent is never shown to the agent under test', /never (?:shown|given|ship)|does not ship|not shipped/i],
    ['tasks are hard and representative, not trivial', /hard/i],
    ['quality is declared before the run', /quality[\s\S]{0,200}before/i],
    ['each cell is repeated', /repeat/i],
    ['the agents\' work is kept with the run', /work\//],
    ['a citation is traceability, and the tasks are still reviewed qualitatively against the intent', /qualitative/i],
  ] as [string, RegExp][]) assert.match(guide, pattern, `the guide teaches that ${what}`);
});
