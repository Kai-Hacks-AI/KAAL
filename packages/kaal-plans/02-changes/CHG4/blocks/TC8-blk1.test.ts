/*---
id: TC8
guid: 3fa800b4-dad8-40d3-bdf3-0fdaa0e2c8d8
verifies: [0927715b-e5b6-4416-91d6-8662c192042e]
---*/
// Release Case of CHG4: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// PLANS_CHG4_BLK1_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['270e56b4-acfd-481f-826c-2c715dd03170', '710d50bf-f014-4a6d-957a-383437f7bc35', '52a1271e-e229-41c0-967b-21654bbbd211', '2cc761d0-caf3-4667-aead-b9b868f75d5b', '47653e1e-faa0-454f-ab56-afb879e8f8d0', '7d930a78-b64b-4009-8a81-9c6f0f4a9cc0', '9bcae8fa-433d-42c1-a4cf-681ba594118c', 'c1739807-5bf7-4924-9716-e305f0d38dfa', '878317ab-abae-4458-a0b9-9806bd8652d6', '06ed8669-44f9-437e-9f3a-22a2dba5fd47', '8b1e2f6a-3d0c-4b7e-9a55-6c2f1d7e4a90', '2f6d1c4e-7a93-4b58-8e0d-a15c3b9e7d24', '6d3a9b07-1c4e-4f82-b5a1-0e7c92d8f316'];

test('BLK1: PLANS Cases GREEN on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'PLANS_CHG4_BLK1_REPORT');
});
