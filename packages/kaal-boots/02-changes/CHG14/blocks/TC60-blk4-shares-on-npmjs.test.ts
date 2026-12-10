/*---
id: TC60
guid: 7b230ed8-3e59-465c-b5cd-1d7c2d673ad9
verifies: [3309bf4e-3a1e-477d-bd6a-19aa658f4f87]
---*/
// Change Case of CHG14: reads the Observer report the consumer passes in; it launches nothing.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// null: the supplier has not confirmed the guid of its Case, so the block is UNKNOWN.
const supplierCase: string | null = null;

test('TC60 verifies BLK2', context => {
  observedGreen(context, supplierCase, 'BOOTS_CHG14_BLK2_REPORT');
});
