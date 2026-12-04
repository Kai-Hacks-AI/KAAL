/*---
id: TC14
guid: 978db7d2-4c5f-4689-a251-1096ca9adc55
verifies: [4914ea7f-5ecc-4ea9-bf6a-f29a3ef001b5]
---*/
// Change-only Case of C1: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('B3: the supplier meets the need', (t) => {
  assertSupplierGreen(t, '8e7f1e64-f4cd-4466-a794-1a83a5138a52', 'installing a skill into a consumer');
});
