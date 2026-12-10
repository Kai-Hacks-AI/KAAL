/*---
id: TC21
guid: e460fe48-cd8b-4f92-bb42-6d9208d11f12
verifies: [814187d2-7fe9-4a50-8af1-f618b9dbb081]
---*/
// Release Case of CHG4: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// PLANS_CHG4_BLK14_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['f434eb87-854b-488a-afd5-cbbfceca809f'];

test('BLK14: Skill built into the shipped result', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'PLANS_CHG4_BLK14_REPORT');
});
