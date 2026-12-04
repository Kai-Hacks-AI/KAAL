/*---
id: TC6
guid: 54ed2624-a535-4b06-8a7e-b0c216084313
verifies: [a98a333a-3add-4808-901b-05aa8a20a739]
---*/
// Pass criterion: Only the selected arms run; a selection without A and B starts no agent and is deterministic; a selection comes directly or by name from a consumer config; bad selections are refused.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { cli, work } from './support.ts';

const row = '11111111-1111-4111-8111-111111111111';
const files = () => ({
  'd.json': JSON.stringify({ scope: 's', reference: 'r', criteria: [row], tasks: { [row]: 'touch marker' } }),
  // The names are the consumer's choice; kaal-reviews defines none.
  'reviews.json': JSON.stringify({ version: 'kaal-reviews/config@1', selections: { wide: ['P', 'A', 'B'], narrow: ['P'] } }),
});
const arms = (r: any) => [...new Set(r?.cells?.map((c: any) => c.arm))].sort();

test('REQ5: a run takes a selection of arms, and only those run', () => {
  const all = work(files());
  const wide = cli(['run', 'd.json', '--arms', 'P,A,B', '--runtime', 'fixture-marker'], all);
  assert.ok(existsSync(join(all, 'marker')), 'a selection with A and B started an agent');
  assert.deepEqual(arms(wide), ['A', 'B', 'P']);
  const p1 = work(files()); const p2 = work(files());
  const r1 = cli(['run', 'd.json', '--arms', 'P', '--runtime', 'fixture-marker'], p1);
  const r2 = cli(['run', 'd.json', '--arms', 'P', '--runtime', 'fixture-marker'], p2);
  assert.ok(!existsSync(join(p1, 'marker')), 'a selection without A and B started no agent');
  assert.deepEqual(arms(r1), ['P']);
  assert.deepEqual(r1?.arms, ['P'], 'the report records the arms selected');
  assert.deepEqual(r1, r2, 'the same selection on one state gives the same report');
});

test('REQ5: a selection by name comes from the consumer config and equals the same arms given directly', () => {
  const a = work(files()); const b = work(files());
  const named = cli(['run', 'd.json', '--config', 'reviews.json', '--selection', 'narrow', '--runtime', 'fixture-marker'], a);
  const direct = cli(['run', 'd.json', '--arms', 'P', '--runtime', 'fixture-marker'], b);
  assert.ok(named, 'the named selection ran');
  assert.deepEqual(named, direct);
});

test('REQ5: an empty, unknown or malformed selection is refused with nothing run', () => {
  for (const args of [['--arms', ''], ['--arms', 'P,X'], ['--config', 'reviews.json', '--selection', 'nope']]) {
    const dir = work(files());
    const r = cli(['run', 'd.json', ...args, '--runtime', 'fixture-marker'], dir);
    assert.ok(r?.refused, `refused: ${args.join(' ')}`);
    assert.ok(!existsSync(join(dir, 'marker')), 'nothing ran');
  }
});
