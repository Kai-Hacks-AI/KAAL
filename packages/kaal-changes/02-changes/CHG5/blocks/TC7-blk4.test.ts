/*---
id: TC7
guid: 680fb9ce-bea1-4ff7-9c0d-5c6a0ea40d70
verifies: [b493f3d4-a0ec-476d-9606-dd5add7cedb3]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// CHANGES_CHG5_BLK4_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['6613a3c0-5e43-45cd-bcc3-b84180b6dac5', '1b38d485-293b-4a9c-9e02-ae21ea1ba3b8', 'db04a36c-c43d-4195-a411-e3be309861c2'];

test('BLK4: Pick and Pack work on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'CHANGES_CHG5_BLK4_REPORT');
});
