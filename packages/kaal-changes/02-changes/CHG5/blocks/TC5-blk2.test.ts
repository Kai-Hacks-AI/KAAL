/*---
id: TC5
guid: 5e516c15-6cc6-4b80-8522-49c5936627b9
verifies: [0f1e2a26-920e-4228-b2b3-279878f86632]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// CHANGES_CHG5_BLK2_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['857d4115-86f7-4798-b695-bb98efea6b7a'];

test('BLK2: The shipped Cases run in a consumer', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'CHANGES_CHG5_BLK2_REPORT', { artifact: true });
});
