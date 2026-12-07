/*---
id: TC3
guid: 723a1d3e-d837-4804-81b6-0079c99e033f
verifies: [ee36f970-67a9-4f4f-a142-85b0cdf8730d]
---*/
// Pass criterion: A check used by two points traces to both without opening any workflow; a check no point uses gives the contract's UNKNOWN.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codes, declare, guards, point, workspace } from './support.ts';

test('a check traces back to its protection points', async () => {
  const dir = workspace({
    'guards.json': declare(point('P1', 'admission', 'into hotfixing', ['shared']), point('P2', 'exit', 'into main', ['shared', 'other'])),
  });
  const used = guards(['trace', 'shared', dir]);
  assert.ok(used.detail, 'a result is printed');
  assert.deepEqual(used.detail.points.map((p: any) => p.id).sort(), ['P1', 'P2']);
  const { UNKNOWN, word } = await codes();
  const none = guards(['trace', 'nobody-uses-this', dir]);
  assert.ok(none.result, 'a result is printed');
  assert.equal(none.result.outcome, word.UNKNOWN);
  assert.equal(none.status, UNKNOWN);
});
