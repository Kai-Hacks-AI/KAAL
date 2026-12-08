/*---
id: TC46
guid: 09b6db5c-ce61-4442-a674-a5346b01ed83
verifies: [b364879a-911b-4347-90ae-7c9c93d65418]
---*/
// Change Case of CHG11: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// BOOTS_CHG11_BLK2_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK2: HOSTS tells where an installed package ships a file', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this need');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'BOOTS_CHG11_BLK2_REPORT');
});
