/*---
id: TC26
guid: b9419816-4e50-48aa-838d-c53d33b60b69
verifies: [a09d99d6-801d-4c95-8dd0-b66712684239]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// BOOTS_CHG9_BLK3_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['6613a3c0-5e43-45cd-bcc3-b84180b6dac5', '1b38d485-293b-4a9c-9e02-ae21ea1ba3b8', 'db04a36c-c43d-4195-a411-e3be309861c2'];

test('BLK3: Pick and Pack work on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'BOOTS_CHG9_BLK3_REPORT');
});
