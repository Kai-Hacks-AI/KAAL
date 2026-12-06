/*---
id: TC23
guid: cad85ae2-0a1a-4bff-8ddc-0c48acf52fd5
verifies: [3543f1b1-1c2a-428d-8b8e-c5cbddc61be9]
---*/
// Change-only Case of CHG2: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import { assertSupplierGreen } from './support.ts';

test('BLK2: the supplier meets the need', (t) => {
  assertSupplierGreen(t, '1b38d485-293b-4a9c-9e02-ae21ea1ba3b8', 'packing from dist');
});
