/*---
id: TC1
guid: 0e1aa362-929d-4b98-813a-68606e960fdf
verifies: [1e355428-49da-462f-9697-00c6347c02f6]
---*/
// Pass criterion: A run record exists with arms A and B, each with agent, model, runtime and digest.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const runs = join(import.meta.dirname, '..', '..', '20-learnings', 'rehearsals', 'RH1', 'runs');

test('INT1: RH1 holds a run with arms A and B and what each recorded', () => {
  assert.ok(existsSync(runs), 'RH1 has runs (the rehearsal was run)');
  const records = readdirSync(runs).map((d) => JSON.parse(readFileSync(join(runs, d, 'run.json'), 'utf8')));
  assert.ok(records.length > 0, 'at least one run record');
  for (const arm of ['A', 'B']) {
    const r = records.find((x) => x.arm === arm);
    assert.ok(r, `a run record for arm ${arm}`);
    for (const f of ['agent', 'model', 'runtime']) assert.ok(r[f], `arm ${arm} records ${f}`);
  }
  assert.ok(records.find((x) => x.arm === 'B').digest, 'arm B records the Skill digest');
});
