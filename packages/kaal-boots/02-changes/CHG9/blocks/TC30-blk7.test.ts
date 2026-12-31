/*---
id: TC30
guid: 0f23374c-ea44-4791-a46f-291208b032df
verifies: [936bd2f7-4fdf-4ad5-a811-a2b50d4ddd7e]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// BOOTS_CHG9_BLK7_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
// No observable supplier Case exists yet (F1); the block stays UNKNOWN until the owner supplies one.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK7: Pack of this release is observable', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'BOOTS_CHG9_BLK7_REPORT', { artifact: true });
});
