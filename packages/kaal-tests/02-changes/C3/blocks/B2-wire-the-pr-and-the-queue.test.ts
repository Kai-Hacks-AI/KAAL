/*---
id: TC43
guid: 09fc5571-bf75-4e81-944e-16b21cac1e68
verifies: [2f7e77cd-9fc1-46ea-be03-99a81ca9eda0]
---*/
// Change-only Case of C3: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-tests' output. No supplier has posted a Case yet,
// so the need is open. The supplier replaces this with a lookup of its own Case by guid, as C1's blocks do.
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('B2: a wirer has a Case for this need', () => {
  assert.fail('no supplier Case yet for B2; the need is stated in packages/kaal-tests/02-changes/C3/blocks/B2-wire-the-pr-and-the-queue.md');
});
