/*---
id: TC39
guid: 0f2a83fc-5522-4271-9a3d-217a8244d6ad
verifies: [21995e2f-0fdb-4ddc-8ba5-943a9c70dcae]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// BOOTS_CHG9_BLK14_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = [];

test('BLK14: SHARES rc.0 is on npmjs', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'BOOTS_CHG9_BLK14_REPORT');
});
