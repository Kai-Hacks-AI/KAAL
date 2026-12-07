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

const matrix = () => JSON.parse(readFileSync(new URL('../coverage.json', home), 'utf8'));

test('GAP1: RH1 is the flagship scenario, versioned, with all packages in play and their interactions, arms, pinning, identities, retention and measurements', () => {
  assert.ok(existsSync(new URL('RH1.md', home)), 'RH1.md exists');
  const e = evals();
  assert.equal(e.id, 'RH1');
  assert.ok(Number.isInteger(e.version), 'the scenario is versioned');
  const m = matrix();
  assert.ok(e.packages.length >= 2, 'a portfolio rehearsal involves at least two packages');
  assert.deepEqual([...e.packages].sort(), [...m.packages].sort(), 'all packages are in play in the flagship');
  assert.ok(Array.isArray(e.interactions) && e.interactions.length > 0, 'the interactions it exercises are listed');
  assert.ok(Array.isArray(e.stages) && e.stages.length > 0, 'the work has stages');
  for (const s of e.stages) {
    assert.ok(s.prompt && Array.isArray(s.targets) && s.targets.length > 0, 'a stage names prompt and targets');
    assert.ok(Array.isArray(s.grading) && s.grading.length > 0 && s.grading.every((g: any) => typeof g.points === 'number'), 'grading is deterministic points');
  }
  assert.deepEqual(Object.keys(e.arms).sort(), ['A', 'B', 'C']);
  assert.match(e.arms.B, /every executable/i, 'arm B keeps executables');
  assert.match(e.arms.B, /guidance/i, 'arm B withholds guidance');
  for (const k of ['snapshot', 'artifact', 'agent', 'evidence', 'measurements', 'independence']) assert.ok(e[k], k + ' is defined');
  assert.equal(e.model ? /not named/i.test(e.model) : true, true, 'the eval names no model');
});

test('GAP1: the shared coverage matrix distinguishes untested, not applicable with a rationale, and observed', () => {
  assert.ok(existsSync(new URL('../coverage.json', home)), 'coverage.json exists beside the rehearsals');
  const m = matrix();
  assert.deepEqual([...m.states].sort(), ['not-applicable', 'observed', 'untested']);
  assert.ok(Array.isArray(m.packages) && m.packages.length > 1, 'packages are listed');
  assert.equal(Object.keys(m.single).length, m.packages.length, 'every package is a cell');
  const n = m.packages.length;
  assert.equal(Object.keys(m.pairs).length, n * (n - 1) / 2, 'every pair of packages is a cell');
  for (const c of [...Object.values<any>(m.single), ...Object.values<any>(m.pairs)]) {
    assert.ok(m.states.includes(c.state), 'a cell has one of the three states');
    if (c.state === 'not-applicable') assert.ok(c.rationale, 'not applicable carries a rationale');
    if (c.state === 'observed') assert.ok(Array.isArray(c.runs) && c.runs.length > 0, 'observed names rehearsal, scenario version and run');
  }
});

test('GAP1: nothing of the dry run is imported', () => {
  assert.ok(!existsSync(new URL('runs/261207-01/', home)), 'no run 261207-01 in the repository');
});
