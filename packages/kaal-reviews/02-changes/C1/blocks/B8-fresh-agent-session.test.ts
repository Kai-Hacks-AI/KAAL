/*---
id: TC19
guid: 62a3c15c-c27d-46b1-91fd-42eadcefac5b
verifies: [83352652-bd7c-4b03-875c-9a48820feb94]
---*/
// Change-only Case of C1: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('B8: the supplier meets the need', (t) => {
  assertSupplierGreen(t, null, 'starting a fresh agent session');
});
