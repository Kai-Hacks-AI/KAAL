/*---
id: TC418
guid: 076afc1c-f64e-4b26-abcc-ff3cc5b992f1
verifies: [877cdd63-43e6-4dd0-bd62-e2d2f97c7fac]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// SHARES_CHG5_BLK2_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['bd6e3e24-653b-4eb6-a901-d37b927bd145', '91f8662f-d4f7-4189-a669-b788faed2102', 'fc441452-2c78-4da4-a607-fe46bc9dfa8a', '4f12b3b0-e15c-43e1-93bb-f8b0e72d5f79', '92190a12-c547-4495-86ec-426e963f94b2', '3d40a0cf-847f-45b4-ac54-62f7bb64f620', 'c18289ef-e15d-436e-8be2-ecf265116818', '85e0a8a4-c536-487d-a998-629bfa91f4ca'];

test('BLK2: CHG4 delivered', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'SHARES_CHG5_BLK2_REPORT');
});
