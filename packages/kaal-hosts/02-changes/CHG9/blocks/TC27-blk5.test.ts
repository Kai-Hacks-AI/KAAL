/*---
id: TC27
guid: 83e26427-fea2-4d36-a797-78f31ecb5f4b
verifies: [f0d9fa7b-c745-45b4-b80c-548af214b6c3]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// HOSTS_CHG9_BLK5_REPORT. It imports nothing from TESTS, PACKAGES or SHARES and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['39050b32-9d99-4e04-b070-dd3b922acbcb', '316eb81b-56b3-40da-aab3-aca77b19c1ef', 'b7387670-af20-4f96-8866-acfc9b011703', '2befc176-4203-414b-bdf9-6279ed2bcf42'];

test('BLK5: Ship and Confirm work on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'HOSTS_CHG9_BLK5_REPORT');
});
