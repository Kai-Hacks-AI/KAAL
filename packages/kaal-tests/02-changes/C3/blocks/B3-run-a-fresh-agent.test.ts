/*---
id: TC44
guid: c1e6b9d8-1558-45fc-b3cc-8c99d241d285
verifies: [6680769a-d2b8-4637-ac08-515e072fa787]
---*/
// Change-only Case of C3: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-tests' output. No supplier has posted a Case yet,
// so the need is open. The supplier replaces this with a lookup of its own Case by guid, as C1's blocks do.
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('B3: a runtime provider has a Case for this need', () => {
  assert.fail('no supplier Case yet for B3; the need is stated in packages/kaal-tests/02-changes/C3/blocks/B3-run-a-fresh-agent.md');
});
