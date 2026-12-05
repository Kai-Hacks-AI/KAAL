/*---
id: TC29
guid: 157996f0-0e09-43d3-808d-910a63167d7e
verifies: [521c4e72-6bda-4b89-b0c5-2cedfeb4ef06]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// BOOTS_CHG9_BLK6_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
// No observable supplier Case exists yet (F1); the block stays UNKNOWN until the owner supplies one.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK6: Pick of this release is observable', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'BOOTS_CHG9_BLK6_REPORT', { artifact: true });
});
