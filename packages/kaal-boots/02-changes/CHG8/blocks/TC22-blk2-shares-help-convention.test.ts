/*---
id: TC22
guid: 54724b50-8137-429c-999b-852f834bd90f
verifies: [6a96e48d-2f69-426d-9dba-de621b26b9a4]
---*/
// Change Case of CHG8: it dies with the Change. The owner of the need may adopt or replace it.
// The consumer runs `kaal-tests observe <supplier Case guid>` and passes the Observer report (the consumer merges several into one) in through BOOTS_CHG8_BLK2_REPORT.
// This Case only reads the report and imports nothing from TESTS or SHARES. Missing or unusable evidence is UNKNOWN (skipped), never GREEN.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// The guids of the supplier Cases, pinned from SHARES on main: the common help convention (SHARES TC308).
const supplierCaseGuids: string[] = ['1ee08847-558a-4328-ad90-83e79bc1dc1e'];

test('BLK2: every supplier Case for the common help convention (SHARES TC308) is GREEN, succeeded and complete in its Observer report', (t) => {
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'BOOTS_CHG8_BLK2_REPORT');
});
