/*---
id: TC431
guid: a7de3df8-3ece-4dd2-a61c-2ea91d8fcf08
verifies: [0583d686-2779-4b55-a15e-59aaf907d071]
---*/
// Target Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, run, workflows } from './support.ts';

test('REQ2: verify workflow judges against the standard', () => {
  const ok = run(['verify', 'workflow', file('w.yml', workflows.good)]);
  assert.equal(ok.status, 0);
  assert.equal(ok.result.outcome, 'PASS');
  for (const bad of ['matrixName', 'noDecision', 'noPrepareWait', 'noResult', 'plannedNoResult'] as const) {
    const r = run(['verify', 'workflow', file('w.yml', workflows[bad])]);
    assert.equal(r.status, 1, bad);
    assert.equal(r.result.outcome, 'FAIL', bad);
    assert.ok(JSON.stringify(r.result.diagnostics).includes(bad === 'plannedNoResult' ? 'planned' : 'verify'), bad + ': names the row');
  }
  assert.equal(run(['verify', 'workflow', file('x.yml', 'not: a workflow')]).status, 2);
  assert.equal(run(['verify', 'workflow', '/absent/w.yml']).status, 2);
  assert.equal(run(['verify', 'workflow']).status, 3);
});
