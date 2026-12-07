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

test('GAP1: RH1 is a versioned discovery rehearsal with no package inventory, interactions or staged prompts in its definition', () => {
  assert.ok(existsSync(new URL('RH1.md', home)), 'RH1.md exists');
  const e = evals();
  assert.equal(e.id, 'RH1');
  assert.ok(Number.isInteger(e.version), 'the rehearsal is versioned');
  assert.equal(e.kind, 'discovery');
  assert.ok(e.objective && e.discovery, 'the objective and the discovery of packages from the snapshot are defined');
  for (const k of ['packages', 'interactions', 'stages', 'tasks', 'scenarios']) assert.ok(!(k in e), `the definition holds no ${k}: the agent discovers them`);
  assert.deepEqual([...e.dimensions].sort(), ['composability', 'discoverability', 'interoperability']);
  assert.equal(e.challenge.pair, 'directed', 'each package challenges every other package');
  assert.equal(e.challenge.selfPairs, 'excluded');
  assert.ok(Array.isArray(e.grading) && e.grading.length > 0 && e.grading.every((g: any) => typeof g.points === 'number'), 'grading is deterministic points over the agent output');
  assert.deepEqual(Object.keys(e.arms).sort(), ['A', 'B', 'C']);
  assert.match(e.arms.B, /every executable/i, 'arm B keeps executables');
  assert.match(e.arms.B, /guidance/i, 'arm B withholds guidance');
  for (const k of ['snapshot', 'artifact', 'agent', 'evidence', 'measurements', 'independence']) assert.ok(e[k], k + ' is defined');
  assert.equal(e.model ? /not named/i.test(e.model) : true, true, 'the eval names no model');
});

test('GAP1: the shared coverage matrix is directional, has no inventory and no self-pairs, and distinguishes untested, not applicable and observed', () => {
  assert.ok(existsSync(new URL('../coverage.json', home)), 'coverage.json exists beside the rehearsals');
  const m = matrix();
  assert.deepEqual([...m.states].sort(), ['not-applicable', 'observed', 'untested']);
  assert.equal(m.directed, true);
  assert.equal(m.selfPairs, 'excluded');
  assert.ok(!('packages' in m), 'the packages are discovered per snapshot, not listed');
  assert.equal(m.default, 'untested', 'an absent cell is untested');
  for (const [key, c] of Object.entries<any>(m.cells)) {
    const [from, to, ...rest] = key.split('->');
    assert.ok(from && to && rest.length === 0 && from !== to, 'a cell is an ordered pair of two different packages: ' + key);
    assert.ok(m.states.includes(c.state), 'a cell has one of the three states');
    if (c.state === 'not-applicable') assert.ok(c.rationale, 'not applicable carries a rationale');
    if (c.state === 'observed') assert.ok(Array.isArray(c.runs) && c.runs.length > 0, 'observed names rehearsal, scenario version, run and dimension');
  }
});

test('GAP1: nothing of the dry run is imported', () => {
  assert.ok(!existsSync(new URL('runs/261207-01/', home)), 'no run 261207-01 in the repository');
});
