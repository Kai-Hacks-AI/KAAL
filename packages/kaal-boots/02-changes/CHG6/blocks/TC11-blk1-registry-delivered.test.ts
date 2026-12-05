/*---
id: TC11
guid: dae287b5-b0a4-4fc7-bcc5-2a5fc9e43078
verifies: [02a2e7ec-228f-4867-8ea3-264e38252d24]
---*/
// Change Case of CHG6: it dies with the Change. The owner of the need may adopt or replace it.
// Own-package need: C5 TC5 (registry records what is installed) reported by Observer.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// The guid of the supplier Case. Null until the supplier confirms it.
const supplierCaseGuid: string | null = '5c0c1cf8-58fc-4a53-a259-291ee783e0ac';

test('BLK1: the supplier Case for registry of installed packages delivered is GREEN, succeeded and complete in its Observer report', (t) => {
  observedGreen(t, supplierCaseGuid, 'BOOTS_CHG6_BLK1_REPORT');
});
