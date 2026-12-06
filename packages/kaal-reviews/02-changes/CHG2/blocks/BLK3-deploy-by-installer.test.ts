/*---
id: TC24
guid: 703c8079-fcff-4cec-a406-0928c37020b1
verifies: [3ccba652-8b4b-41cf-9476-5835d1a1e55d]
---*/
// Change-only Case of CHG2: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('BLK3: the supplier meets the need', (t) => {
  assertSupplierGreen(t, '8e7f1e64-f4cd-4466-a794-1a83a5138a52', 'installing a skill into a consumer');
});
