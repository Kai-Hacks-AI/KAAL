/*---
id: TC4
guid: 0c734b30-3860-4c9b-9693-4e49d97a9737
verifies: [739f3c9e-5b9e-48da-85df-cf9c6225789f]
---*/
// Pass criterion: An empty tree and an invalid guards.json are UNKNOWN with a reason and a non-zero exit; a folder without a declaration beside a declaring folder is not UNKNOWN.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit } from './support.ts';

test('missing evidence is UNKNOWN', () => {
  const empty = run({ 'README.md': 'nothing declared' });
  assert.ok(empty.report, 'a report is printed');
  assert.ok(empty.report.unknown, 'a tree without declarations is UNKNOWN');
  assert.notEqual(empty.status, 0);

  const invalid = run({ 'guards.json': '{ not json' });
  assert.ok(invalid.report, 'a report is printed');
  assert.ok(invalid.report.unknown || invalid.report.guards.some((x: any) => x.unknown));
  assert.notEqual(invalid.status, 0);
});

test('a folder without a declaration is not UNKNOWN', () => {
  const { status, report } = run({ 'a/guards.json': declare('a', exit(0)), 'b/readme.md': 'declares nothing' });
  assert.ok(report, 'a report is printed');
  assert.equal(report.unknown, undefined);
  assert.equal(report.guards.length, 1);
  assert.equal(status, 0);
});
