/*---
id: TC22
guid: 917abfd5-6576-4680-8789-1d120773c9e2
verifies: [8314b1d0-cd38-429b-9013-b2c2a5ca4ee4]
---*/
// Change-only Case of CHG2: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('BLK1: the supplier meets the need', (t) => {
  assertSupplierGreen(t, '6613a3c0-5e43-45cd-bcc3-b84180b6dac5', 'a declared TypeScript build');
});
