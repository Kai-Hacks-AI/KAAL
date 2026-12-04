/*---
id: TC13
guid: 658dddf5-2ea7-4be4-b665-cf1b75fd03c7
verifies: [9b20a895-7c20-43d2-89d4-4763c106cf79]
---*/
// Change-only Case of C1: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('B2: the supplier meets the need', (t) => {
  assertSupplierGreen(t, '1b38d485-293b-4a9c-9e02-ae21ea1ba3b8', 'packing from dist');
});
