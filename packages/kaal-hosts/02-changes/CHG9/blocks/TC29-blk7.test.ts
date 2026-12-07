/*---
id: TC29
guid: e115bffe-3d7e-411e-b33d-00767e34fe45
verifies: [0f09d5cc-8b07-4966-be2a-7eddc8cd539d]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// HOSTS_CHG9_BLK7_REPORT. It imports nothing from TESTS, PACKAGES or SHARES and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['5d42d9c7-a29c-4362-b7f7-e66f30d999a1', '9a2111d4-a0af-44d6-81a0-7b35917d513e', 'a1ab2b94-b2fe-4a62-8693-bba354daa2a2', '72f1507b-71b7-4128-945d-682f79e62efc', 'd4dfd268-df2d-4f0b-985b-0bdcc5be9cfe', '5460db28-a9ee-4644-8913-a74abdeec8ac'];

test('BLK7: The HOSTS package is complete for rc.0', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'HOSTS_CHG9_BLK7_REPORT');
});
