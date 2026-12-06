/*---
id: TC17
guid: 0f476621-8f46-49a0-9637-2ef88e605afe
verifies: [08ea0aba-7599-4c69-9882-4e9f45e4223f]
---*/
// Change-only Case of C1: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('B6: the supplier meets the need', (t) => {
  assertSupplierGreen(t, null, 'judging a review report');
});
