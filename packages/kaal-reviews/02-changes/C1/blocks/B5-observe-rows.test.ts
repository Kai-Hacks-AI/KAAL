/*---
id: TC16
guid: b8ca4dc8-9825-4d67-a746-0217239a4b70
verifies: [021fee6a-8a49-4e20-b16d-6b4efbb8b71a]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-reviews' output; whether the need is open is this Case's outcome.
// A null guid means the supplier has not confirmed its Case yet, so the need is open.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B5: the supplier meets the need', () => {
  assertSupplierCaseGreen('kaal-tests', null, 'observing each key row of an eval report');
});
