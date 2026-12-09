/*---
id: TC417
guid: d4c1fafe-9e8f-4cbb-a237-d3a32ddb3f1e
verifies: [b02cc91e-9cbf-4e22-8bf4-6b04da673a9d]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// SHARES_CHG5_BLK1_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['aae83e46-28bc-4c3e-b8d6-d3f9945394b5', 'd1bc0005-e98c-4c74-9c0c-e89f28c4cc50', '2380de1b-e90c-4dbf-bbf2-f761082c26be', '1434ec89-7a40-46b2-9641-179f0df55824', 'a1e294fa-3073-476f-8b11-5f442acc08b8', 'bab697cc-1c92-4eee-b4c9-7ea857886f49', 'dff4e0a7-5dc8-4611-9d5a-6077be0b7a40', '1ee08847-558a-4328-ad90-83e79bc1dc1e', 'c7874148-f5fa-44c4-b8cf-32a51b80352f', 'a2809f87-1ad0-4676-a047-b05c646ab834', '1adc0772-82d1-4879-ad60-88992ea90685', '3197f085-4738-4602-b228-60cb94d8eac2'];

test('BLK1: SHARES Cases GREEN on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'SHARES_CHG5_BLK1_REPORT');
});
