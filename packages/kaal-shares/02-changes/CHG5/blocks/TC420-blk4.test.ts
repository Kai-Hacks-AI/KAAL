/*---
id: TC420
guid: cc538ae3-713b-4f8d-9442-a4bda77414e9
verifies: [289922c0-0a19-4b69-8bc1-876ab14b0dda]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// SHARES_CHG5_BLK4_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['39050b32-9d99-4e04-b070-dd3b922acbcb', '316eb81b-56b3-40da-aab3-aca77b19c1ef', 'b7387670-af20-4f96-8866-acfc9b011703', '2befc176-4203-414b-bdf9-6279ed2bcf42'];

test('BLK4: Ship and Confirm work on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'SHARES_CHG5_BLK4_REPORT');
});
