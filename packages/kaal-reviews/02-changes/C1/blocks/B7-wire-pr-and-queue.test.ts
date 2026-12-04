/*---
id: TC18
guid: b0f05244-6c30-472a-9080-74f27057e5b9
verifies: [c5151924-f79e-4033-9ad5-9a5b48dfdeb0]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-reviews' output; whether the need is open is this Case's outcome.
// A null guid means the supplier has not confirmed its Case yet, so the need is open.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B7: the supplier meets the need', () => {
  assertSupplierCaseGreen('kaal-guard', null, 'wiring a PR check and a merge-queue check');
});
