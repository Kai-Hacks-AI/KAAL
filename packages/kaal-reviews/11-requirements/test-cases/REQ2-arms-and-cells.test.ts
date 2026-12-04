/*---
id: TC3
guid: 6805f144-492b-4c47-afe4-360250d8eaae
verifies: [99117c45-7356-4249-98b5-19face31ca2f]
---*/
// Pass criterion: Three rows in three arms give nine cells; P cells carry no agent; a row without a task is an UNKNOWN cell.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cli, work } from './support.ts';

const guids = ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', '33333333-3333-4333-8333-333333333333'];

test('REQ2: every row is a cell in each arm, and every cell is recorded', () => {
  const dir = work({
    'd.json': JSON.stringify({ scope: 's', reference: 'r', criteria: guids, tasks: { [guids[0]]: 'do a', [guids[1]]: 'do b' } }),
    'obs.json': JSON.stringify({}),
  });
  const report = cli(['run', 'd.json', '--station', 'pr', '--runtime', 'fixture'], dir);
  const cells = report?.cells ?? [];
  assert.equal(cells.length, 9, 'three rows in arms P, A and B');
  for (const c of cells.filter((x: any) => x.arm === 'P')) assert.equal(c.agent, null, 'arm P starts no agent');
  for (const c of cells.filter((x: any) => x.arm !== 'P' && x.row !== guids[2])) for (const f of ['agent', 'model', 'runtime']) assert.ok(c[f], `cell records ${f}`);
  assert.ok(cells.filter((x: any) => x.row === guids[2]).every((c: any) => c.outcome === 'UNKNOWN'), 'a row without a task is UNKNOWN');
});
