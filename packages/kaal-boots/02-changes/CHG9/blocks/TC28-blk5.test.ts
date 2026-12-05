/*---
id: TC28
guid: 85602866-3770-49d8-a31d-84eed7b5398a
verifies: [ca15b840-4630-4c7e-81f5-71be579e9ca7]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// BOOTS_CHG9_BLK5_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['e23d07a0-94f4-4c91-87ab-a164231e3a0f'];

test('BLK5: Release tags are immutable', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'BOOTS_CHG9_BLK5_REPORT');
});
