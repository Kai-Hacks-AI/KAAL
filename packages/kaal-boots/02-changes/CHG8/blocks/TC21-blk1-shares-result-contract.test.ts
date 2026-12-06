/*---
id: TC21
guid: 69a60ff1-4bcd-4f93-8d95-561b23fd3528
verifies: [0e90b591-5ffe-416d-a077-b33507d19893]
---*/
// Change Case of CHG8: it dies with the Change. The owner of the need may adopt or replace it.
// The consumer runs `kaal-tests observe <supplier Case guid>` and passes the Observer report (the consumer merges several into one) in through BOOTS_CHG8_BLK1_REPORT.
// This Case only reads the report and imports nothing from TESTS or SHARES. Missing or unusable evidence is UNKNOWN (skipped), never GREEN.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// The guids of the supplier Cases, pinned from SHARES on main: exit codes (SHARES TC301) and result envelope (SHARES TC302).
const supplierCaseGuids: string[] = ['d1bc0005-e98c-4c74-9c0c-e89f28c4cc50', '2380de1b-e90c-4dbf-bbf2-f761082c26be'];

test('BLK1: every supplier Case for exit codes (SHARES TC301) and result envelope (SHARES TC302) is GREEN, succeeded and complete in its Observer report', (t) => {
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'BOOTS_CHG8_BLK1_REPORT');
});
