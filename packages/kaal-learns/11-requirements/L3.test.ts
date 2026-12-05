/*---
id: L3
guid: 1c6a8df4-b4f3-4557-aa6e-b934c0f07866
verifies: [c3afe7d9-9f6a-4b09-94a1-12d5b003afad]
---*/
// RED at PLAN: the check does not exist yet (GAP1).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, conforming, pkg, prefix, record, run } from './support.ts';

test('L3: a run pointing at an existing definition is GREEN, one without or pointing at nothing is RED', () => {
  const key = '20-learnings/rehearsals/RH1/runs/261205-01/run.json';
  assert.equal(check(pkg(conforming())).verdict, 'GREEN');
  assert.equal(check(pkg({ ...conforming(), [key]: run() })).verdict, 'RED', 'no definition field');
  assert.equal(check(pkg({ ...conforming(), [key]: run('13-source/skill/evals/missing.json') })).verdict, 'RED', 'definition does not exist');
});
