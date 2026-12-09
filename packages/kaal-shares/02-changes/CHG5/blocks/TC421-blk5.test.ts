/*---
id: TC421
guid: 1c31ffc1-36d9-4203-9634-cafc6da99faa
verifies: [a3d5c05a-4d0a-4d2c-8bfb-b619d073968c]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// SHARES_CHG5_BLK5_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['e23d07a0-94f4-4c91-87ab-a164231e3a0f'];

test('BLK5: Release tags are immutable', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'SHARES_CHG5_BLK5_REPORT');
});
