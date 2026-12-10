/*---
id: TC22
guid: bd2a8113-0112-4896-9b09-9a1f843901a3
verifies: [815028b5-b4e1-4e91-816e-12079014eb41]
---*/
// Release Case of CHG4: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// PLANS_CHG4_BLK15_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['5cf2e52b-716d-435d-b11e-eb2ecfb3cc7f'];

test('BLK15: Skill deployed by the registry', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'PLANS_CHG4_BLK15_REPORT');
});
