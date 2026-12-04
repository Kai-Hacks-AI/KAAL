/*---
id: TC6
guid: 54ed2624-a535-4b06-8a7e-b0c216084313
verifies: [a98a333a-3add-4808-901b-05aa8a20a739]
---*/
// Pass criterion: The pr station starts agents and the queue station does not; the queue is deterministic.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { cli, work } from './support.ts';

const row = '11111111-1111-4111-8111-111111111111';
const files = () => ({ 'd.json': JSON.stringify({ scope: 's', reference: 'r', criteria: [row], tasks: { [row]: 'touch marker' } }) });

test('REQ5: the pr station runs all arms, the queue station runs arm P only', () => {
  const pr = work(files());
  const prReport = cli(['run', 'd.json', '--station', 'pr', '--runtime', 'fixture-marker'], pr);
  assert.ok(existsSync(join(pr, 'marker')), 'the pr station started an agent');
  assert.deepEqual([...new Set(prReport?.cells?.map((c: any) => c.arm))].sort(), ['A', 'B', 'P']);
  const q1 = work(files()); const q2 = work(files());
  const r1 = cli(['run', 'd.json', '--station', 'queue', '--runtime', 'fixture-marker'], q1);
  const r2 = cli(['run', 'd.json', '--station', 'queue', '--runtime', 'fixture-marker'], q2);
  assert.ok(!existsSync(join(q1, 'marker')), 'the queue station started no agent');
  assert.deepEqual([...new Set(r1?.cells?.map((c: any) => c.arm))], ['P']);
  assert.equal(r1?.station, 'queue');
  assert.deepEqual(r1, r2, 'two queue runs give the same report');
});
