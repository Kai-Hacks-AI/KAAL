/*---
id: TC13
guid: 8c4881b9-2059-410a-9672-48f5d8893df9
verifies: [be82b7ca-2313-45c4-9d80-a55a14aaeaea]
---*/
// Change Case of CHG6: it dies with the Change. The owner of the need may adopt or replace it.
// The supplier (HOSTS) confirms the guid of its Case for platform-specific command launching.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// The guid of the supplier Case. Null until the supplier confirms it.
const supplierCaseGuid: string | null = null;

test('BLK3: the supplier Case for platform-specific launching of a command is GREEN, succeeded and complete in its Observer report', (t) => {
  observedGreen(t, supplierCaseGuid, 'BOOTS_CHG6_BLK3_REPORT');
});
