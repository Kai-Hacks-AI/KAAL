/*---
id: TC23
guid: 3cf57a2d-34ce-4f59-92da-8e6d20a37f84
verifies: [bddf1de9-f457-483e-a724-8882c8a5e7ad]
---*/
// Release Case of CHG9: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// HOSTS_CHG9_BLK1_REPORT. It imports nothing from TESTS, PACKAGES or SHARES and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['9ddd7eeb-a41c-4d82-89d5-077e3f8cc1d5', '25d17dd1-4185-4634-94f6-06be29a4a415', '94d0199e-39b5-4d70-aacf-7009d87a951a', '969f0534-2bc7-4c3e-9828-53d580792b59', 'd468c69c-4eb0-4fc6-ae6e-cbfc8b09f489', '07af41df-9bfd-4096-883f-ac8916aaff93', 'fbc93e52-044b-4d63-9c25-57b287b6236b', 'd83d77d8-fb20-45a6-8921-2b280d434bb3', 'a91c6e03-48d7-4f25-b3e0-5d27c8f1b6a4'];

test('BLK1: HOSTS Cases GREEN on all three operating systems', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'HOSTS_CHG9_BLK1_REPORT');
});
