/*---
id: TC18
guid: b0f05244-6c30-472a-9080-74f27057e5b9
verifies: [c5151924-f79e-4033-9ad5-9a5b48dfdeb0]
---*/
// Change-only Case of C1: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('B7: the supplier meets the need', (t) => {
  assertSupplierGreen(t, null, 'wiring a consumer review ruleset');
});
