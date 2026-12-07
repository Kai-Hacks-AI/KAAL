/*---
id: TC13
guid: 2ecd8f49-38b5-441e-ac35-b5ddd4962051
verifies: [8bdc8bc2-23cd-4c4f-bb96-04fdd5fcb014]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// CHANGES_CHG5_BLK10_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK10: Owner authorization of the exact artifact', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'CHANGES_CHG5_BLK10_REPORT', { artifact: true });
});
