/*---
id: TC42
guid: dce6cf0f-cb49-48ce-8324-902cd8672ede
verifies: [448bbf6e-0260-40c7-8263-c6aa926bfda1]
---*/
// Change-only Case of C3: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-tests' output. No supplier has posted a Case yet,
// so the need is open. The supplier replaces this with a lookup of its own Case by guid, as C1's blocks do.
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('B1: a judge has a Case for this need', () => {
  assert.fail('no supplier Case yet for B1; the need is stated in packages/kaal-tests/02-changes/C3/blocks/B1-judge-the-eval-observation.md');
});
