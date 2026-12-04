/*---
id: TC17
guid: 0f476621-8f46-49a0-9637-2ef88e605afe
verifies: [08ea0aba-7599-4c69-9882-4e9f45e4223f]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-reviews' output; whether the need is open is this Case's outcome.
// A null guid means the supplier has not confirmed its Case yet, so the need is open.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B6: the supplier meets the need', () => {
  assertSupplierCaseGreen('kaal-controls', null, 'judging a review report');
});
