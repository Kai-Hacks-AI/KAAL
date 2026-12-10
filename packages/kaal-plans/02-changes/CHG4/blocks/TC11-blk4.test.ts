/*---
id: TC11
guid: f360d135-7fb4-4ebc-9a74-12e373e6bce8
verifies: [814e34ae-6d3c-475c-9f70-f15db2df12c7]
---*/
// Release Case of CHG4: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// PLANS_CHG4_BLK4_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['39050b32-9d99-4e04-b070-dd3b922acbcb', '316eb81b-56b3-40da-aab3-aca77b19c1ef', 'b7387670-af20-4f96-8866-acfc9b011703', '2befc176-4203-414b-bdf9-6279ed2bcf42'];

test('BLK4: Ship and Confirm work on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'PLANS_CHG4_BLK4_REPORT');
});
