/*---
id: TST20
guid: 33e296d1-4ed6-4523-b332-0c567dea07e6
verifies: [f7621a29-02e1-4a6b-94fa-b9c6f33d4e0e]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-tests' output; whether the need is open is this Case's outcome.
import { test } from 'node:test';
import { assertSupplierCaseAwaited } from './support.ts';

// The method exists: a rehearsal whose runs record agent, model, runtime and digest, with and without the skill.
test('B4: the supplier has the eval method, shown on its own fixture', () => {
  assertSupplierCaseAwaited('kaal-guides', 'packages/kaal-guides/02-changes/C1/plan.md, "Test Case"', 'the eval method');
});
