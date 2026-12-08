/*---
id: TC26
guid: da02134c-c1a2-4bd4-978f-f825f1ad7f84
verifies: [f7e92dfe-da38-4bb2-b28e-7cdae7a27dc9]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// HOSTS_CHG9_BLK4_REPORT. It imports nothing from TESTS, PACKAGES or SHARES and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['6613a3c0-5e43-45cd-bcc3-b84180b6dac5', '1b38d485-293b-4a9c-9e02-ae21ea1ba3b8', 'db04a36c-c43d-4195-a411-e3be309861c2'];

test('BLK4: Pick and Pack work on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'HOSTS_CHG9_BLK4_REPORT');
});
