/*---
id: TC26
guid: 159d105a-6296-49a7-b0ae-aab08d5668e0
verifies: [ea99db25-253a-466a-baba-42c9fb93fdc0]
---*/
// Change-only Case of CHG2: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('BLK4: the supplier meets the need', (t) => {
  assertSupplierGreen(t, null, 'a shared command contract');
});
