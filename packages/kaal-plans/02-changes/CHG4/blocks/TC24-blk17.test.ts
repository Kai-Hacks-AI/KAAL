/*---
id: TC24
guid: 9f236aaf-567d-4cb0-8d1c-115ab6cd7a1e
verifies: [6d320d0f-5cbb-4163-98fc-a5a64d175fa8]
---*/
// Release Case of CHG4: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// PLANS_CHG4_BLK17_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK17: SHARES adoption by kaal-plans ready', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'PLANS_CHG4_BLK17_REPORT');
});
