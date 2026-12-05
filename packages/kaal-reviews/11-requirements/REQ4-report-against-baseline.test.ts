/*---
id: TC5
guid: 10815751-1fb5-4df4-a0ce-baeb55f0818e
verifies: [02609b5a-f89f-42bb-aa80-3b6b23a042bc]
---*/
// Pass criterion: Four rows give same, better, worse and unknown; the report is versioned and has no verdict.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cli, work } from './support.ts';

const rows = ['a', 'b', 'c', 'd'];

test('REQ4: each row is observed against the baseline, with no verdict', () => {
  const observed = { a: 'GREEN', b: 'GREEN', c: 'RED' };           // d is missing
  const baseline = { a: 'GREEN', b: 'RED', c: 'GREEN', d: 'GREEN' };
  const dir = work({ 'obs.json': JSON.stringify(observed), 'base.json': JSON.stringify(baseline), 'd.json': JSON.stringify({ scope: 'package@rev', reference: 'baseline@earlier', criteria: rows }) });
  const report = cli(['validate', 'd.json', '--observed', 'obs.json', '--baseline', 'base.json'], dir);
  assert.equal(report?.version, 'kaal-reviews/report@1');
  const rel = Object.fromEntries((report?.rows ?? []).map((r: any) => [r.row, r.relation]));
  assert.deepEqual(rel, { a: 'same', b: 'better', c: 'worse', d: 'unknown' });
  assert.equal(report.rows.find((r: any) => r.row === 'd').observed, 'UNKNOWN', 'missing evidence is UNKNOWN');
  assert.ok(!('verdict' in report) && !('pass' in report), 'the report has no verdict');
});
