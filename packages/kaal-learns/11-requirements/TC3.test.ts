/*---
id: TC3
guid: 1c6a8df4-b4f3-4557-aa6e-b934c0f07866
verifies: [c3afe7d9-9f6a-4b09-94a1-12d5b003afad]
---*/
// RED at PLAN: the check does not exist yet (GAP1).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, codes, conforming, pkg, run } from './support.ts';

const key = '20-learnings/rehearsals/RH1/runs/261205-01/run.json';
test('TC3: a run naming a retained definition reports no fact', () => {
  assert.deepEqual(codes(check(pkg(conforming())), 'run.json'), []);
});

test('TC3: a run without definition or pointing at nothing is reported', () => {
  assert.deepEqual(codes(check(pkg({ ...conforming(), [key]: run() })), 'run.json'), ['run-without-definition']);
  assert.deepEqual(codes(check(pkg({ ...conforming(), [key]: run('13-source/skill/evals/missing.json') })), 'run.json'), ['definition-unresolved']);
});
