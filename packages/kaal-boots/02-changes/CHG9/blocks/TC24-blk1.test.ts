/*---
id: TC24
guid: 0fe489e8-17fe-4c15-9af8-26944d8efd74
verifies: [5e58734b-f540-4185-9df6-848b6b9a705d]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// BOOTS_CHG9_BLK1_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['8e7f1e64-f4cd-4466-a794-1a83a5138a52', 'bb90399e-38b8-42ce-b55c-4c36a497a0c9', 'cf9a88dd-b034-4c08-b4d8-b41b79a7c7fd', '0aa522de-13a3-4ffc-92bb-eae7c7a26c5a', 'b2714b11-770d-46ba-8892-ecc058164657', '5661365a-7d34-460c-8ec7-f2d0a4fef0b3', '17bf4024-b411-45b9-bcc5-5e8ff9305715', '45389f9e-b917-47e9-9983-1a40b7e7cd87', '9a990da7-7842-4d05-883f-65435497774b', 'd0874e2c-f12e-4444-a587-09fc2d02c848'];

test('BLK1: BOOTS Cases GREEN on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'BOOTS_CHG9_BLK1_REPORT');
});
