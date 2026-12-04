/*---
id: TC13
guid: 658dddf5-2ea7-4be4-b665-cf1b75fd03c7
verifies: [9b20a895-7c20-43d2-89d4-4763c106cf79]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own fixture, never with kaal-reviews' output; whether the need is open is this Case's outcome.
// A null guid means the supplier has not confirmed its Case yet, so the need is open.
import { test } from 'node:test';
import { assertSupplierCaseGreen } from './support.ts';

test('B2: the supplier meets the need', () => {
  assertSupplierCaseGreen('kaal-packages', '1b38d485-293b-4a9c-9e02-ae21ea1ba3b8', 'packing from dist');
});
