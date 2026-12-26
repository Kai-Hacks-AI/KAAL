/*---
id: TC795
guid: eb4c3304-c324-4da2-b21c-d38ac8c25cf2
verifies: [2b6c29e6-5277-49c4-818b-df6d52fc6c80]
---*/
// Change Test Case of CHG81: it dies with the Change. It runs CHG80's leg B (the real steps of the confirm job on the recorded sigstore@2.3.1 candidate, with the pinned verifier) and asserts what a correct publication must reach.
// RED today: the relation and PACKAGES' Confirm are PASS, and the job's stopgap read of the provenance adds UNKNOWN. It needs CHG80 on main (its fixture and recorded tarball).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { confirmRun, recordedCommit } from '../../CHG80/gaps/demonstration.fixture.ts';

test('GAP1: a correct publication (both attestations authentic, bound, naming the dispatched commit, the declared publisher) ends the confirm job PASS, with no stopgap finding', { timeout: 300000 }, async () => {
  const r = await confirmRun();
  assert.equal(r.relation.verdict, 'PASS', r.relation.reason);
  assert.equal(r.confirm?.packages, 'PASS');
  assert.deepEqual(r.confirm?.findings, [], 'the job adds no finding of its own');
  assert.equal(r.overall, 'PASS', r.reason);
  assert.ok(recordedCommit);
});
