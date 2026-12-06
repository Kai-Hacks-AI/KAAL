/*---
id: TC20
guid: 745c2acb-a613-46ca-a3e9-b342fca271ee
verifies: [021fee6a-8a49-4e20-b16d-6b4efbb8b71a]
---*/
// Change-only Case of C1: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('B5: the supplier meets the need', (t) => {
  assertSupplierGreen(t, 'c4ccec92-3482-4630-bf8e-9357ad554deb', 'observing each key row of an eval report');
});
