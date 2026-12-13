/*---
id: TC25
guid: 2e0cad8c-8142-41cf-988d-403238156539
verifies: [538ca2cf-155b-4585-9ccb-acb0a2d1edc5]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// BOOTS_CHG9_BLK2_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['d1bc0005-e98c-4c74-9c0c-e89f28c4cc50', '2380de1b-e90c-4dbf-bbf2-f761082c26be', '1ee08847-558a-4328-ad90-83e79bc1dc1e'];

test('BLK2: SHARES command contract delivered', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'BOOTS_CHG9_BLK2_REPORT');
});
