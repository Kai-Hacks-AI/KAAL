/*---
id: TC30
guid: e733dead-6e94-4dce-8be8-7b000cdec081
verifies: [32191b10-4944-40e4-b0cc-7910e2cc8cba]
---*/
// Change Case of CHG13: it dies with the Change. It reads the RH1 definition and the run folder only.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const home = new URL('../../../../20-learnings/rehearsals/RH1/', import.meta.url);
const evals = () => JSON.parse(readFileSync(new URL('evals.json', home), 'utf8'));

test('GAP1: RH1 defines tasks, arms, pinning, identities, retention, measurements and coverage', () => {
  assert.ok(existsSync(new URL('RH1.md', home)), 'RH1.md exists');
  const e = evals();
  assert.equal(e.id, 'RH1');
  assert.equal(Object.keys(e.tasks).length, 6, 'six stable tasks');
  for (const t of Object.values<any>(e.tasks)) {
    assert.ok(t.prompt && t.capability && Array.isArray(t.targets) && t.targets.length > 0, 'a task names prompt, capability and targets');
    assert.ok(Array.isArray(t.grading) && t.grading.length > 0 && t.grading.every((g: any) => typeof g.points === 'number'), 'grading is deterministic points');
  }
  assert.deepEqual(Object.keys(e.arms).sort(), ['A', 'B', 'C']);
  assert.match(e.arms.B, /every executable/i, 'arm B keeps executables');
  assert.match(e.arms.B, /guidance/i, 'arm B withholds guidance');
  for (const k of ['snapshot', 'artifact', 'agent', 'evidence', 'measurements', 'coverage', 'independence']) assert.ok(e[k], k + ' is defined');
  assert.equal(e.model ? /not named/i.test(e.model) : true, true, 'the eval names no model');
});

test('GAP1: nothing of the dry run is imported', () => {
  assert.ok(!existsSync(new URL('runs/261207-01/', home)), 'no run 261207-01 in the repository');
});
