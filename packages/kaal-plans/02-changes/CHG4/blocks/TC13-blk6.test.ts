/*---
id: TC13
guid: 61ce2b98-51da-4f71-aa08-d7fb5266b837
verifies: [844dc89e-e5b4-4252-bdd1-1a89ac57f457]
---*/
// Release Case of CHG4: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// PLANS_CHG4_BLK6_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK6: Pick of this release is observable', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'PLANS_CHG4_BLK6_REPORT');
});
