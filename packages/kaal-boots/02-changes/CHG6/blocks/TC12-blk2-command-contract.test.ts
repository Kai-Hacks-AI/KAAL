/*---
id: TC12
guid: 608d82be-663a-4926-8678-7b34c217f3e3
verifies: [6f72495b-5070-4e16-927c-1f4411199af8]
---*/
// Change Case of CHG6: it dies with the Change. The owner of the need may adopt or replace it.
// The supplier (SHARES) confirms the guid of its Case for the command contract and help convention.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// The guid of the supplier Case. Null until the supplier confirms it.
const supplierCaseGuid: string | null = null;

test('BLK2: the supplier Case for common command contract and help convention is GREEN, succeeded and complete in its Observer report', (t) => {
  observedGreen(t, supplierCaseGuid, 'BOOTS_CHG6_BLK2_REPORT');
});
