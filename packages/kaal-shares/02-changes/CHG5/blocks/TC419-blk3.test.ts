/*---
id: TC419
guid: c95c0817-9f1b-46f4-8979-58afd8f6eb2a
verifies: [930dbd84-8641-4201-9322-2598aa00b75a]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// SHARES_CHG5_BLK3_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['6613a3c0-5e43-45cd-bcc3-b84180b6dac5', '1b38d485-293b-4a9c-9e02-ae21ea1ba3b8', 'db04a36c-c43d-4195-a411-e3be309861c2'];

test('BLK3: Pick and Pack work on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'SHARES_CHG5_BLK3_REPORT');
});
