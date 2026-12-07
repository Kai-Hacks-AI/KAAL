/*---
id: TC24
guid: b15c006c-9e48-42ea-af8c-a09ef266920f
verifies: [1f7fda95-c745-4757-bec2-1e07124edfeb]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// HOSTS_CHG9_BLK2_REPORT. It imports nothing from TESTS, PACKAGES or SHARES and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['d1bc0005-e98c-4c74-9c0c-e89f28c4cc50', '2380de1b-e90c-4dbf-bbf2-f761082c26be', '1ee08847-558a-4328-ad90-83e79bc1dc1e'];

test('BLK2: SHARES command contract delivered', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'HOSTS_CHG9_BLK2_REPORT');
});
