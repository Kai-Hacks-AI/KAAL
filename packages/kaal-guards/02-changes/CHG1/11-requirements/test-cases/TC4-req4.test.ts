/*---
id: TC4
guid: 0c734b30-3860-4c9b-9693-4e49d97a9737
verifies: [739f3c9e-5b9e-48da-85df-cf9c6225789f]
---*/
// Pass criterion: An empty tree, an unknown subject and an invalid guards.json are an UNKNOWN result with a diagnostic and the SHARES UNKNOWN exit code; a folder without a declaration beside a declaring folder is not UNKNOWN.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit, codes } from './support.ts';

test('missing evidence is UNKNOWN', async () => {
  const { UNKNOWN, word } = await codes();
  const unknownOf = (r: any) => r.result?.outcome === word.UNKNOWN && r.result.execution === word.COMPLETED && r.result.diagnostics.length > 0;
  const empty = run({ 'README.md': 'nothing declared' });
  assert.ok(empty.report, 'a report is printed');
  assert.ok(unknownOf(empty), 'a tree without declarations is UNKNOWN with a diagnostic');
  assert.equal(empty.status, UNKNOWN);

  const unknownSubject = run({ 'guards.json': declare('g', exit(0), 'publication') });
  assert.ok(unknownSubject.report, 'a report is printed');
  assert.ok(unknownOf(unknownSubject), 'a subject nothing is assigned to is UNKNOWN');
  assert.deepEqual(unknownSubject.report.subjects, ['publication']);
  assert.equal(unknownSubject.status, UNKNOWN);

  const invalid = run({ 'guards.json': '{ not json' });
  assert.ok(invalid.report, 'a report is printed');
  assert.ok(unknownOf(invalid));
  assert.equal(invalid.status, UNKNOWN);
});

test('a folder without a declaration is not UNKNOWN', async () => {
  const { status, result, report } = run({ 'a/guards.json': declare('a', exit(0)), 'b/readme.md': 'declares nothing' });
  assert.ok(report, 'a report is printed');
  assert.equal(result.outcome, (await codes()).word.PASS);
  assert.equal(report.safeguards.length, 1);
  assert.equal(status, (await codes()).PASS);
});
