/*---
id: TC8
guid: 59859053-3fe0-4b33-9763-a0e7d48000e0
verifies: [86785487-e444-471b-bac4-4025e60d8000]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// CHANGES_CHG5_BLK5_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['39050b32-9d99-4e04-b070-dd3b922acbcb', '316eb81b-56b3-40da-aab3-aca77b19c1ef', 'b7387670-af20-4f96-8866-acfc9b011703', '2befc176-4203-414b-bdf9-6279ed2bcf42'];

test('BLK5: Ship and Confirm work on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'CHANGES_CHG5_BLK5_REPORT');
});
