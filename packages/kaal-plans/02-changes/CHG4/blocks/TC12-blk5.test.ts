/*---
id: TC12
guid: 6f3f2324-5e4b-4296-b0b7-ae71e9f970f6
verifies: [70c5b672-f40c-4af1-9f12-89cf4f2b789f]
---*/
// Release Case of CHG4: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// PLANS_CHG4_BLK5_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['e23d07a0-94f4-4c91-87ab-a164231e3a0f'];

test('BLK5: Release tags are immutable', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'PLANS_CHG4_BLK5_REPORT');
});
