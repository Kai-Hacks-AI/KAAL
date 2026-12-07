/*---
id: TC9
guid: 10e5bfb5-cde4-48ae-afe0-58b2d41746ae
verifies: [f6d2cc36-ab79-4cc5-abcb-3b15fce8ce00]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// CHANGES_CHG5_BLK6_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['e23d07a0-94f4-4c91-87ab-a164231e3a0f'];

test('BLK6: Release tags are immutable', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'CHANGES_CHG5_BLK6_REPORT');
});
