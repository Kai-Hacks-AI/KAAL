/*---
id: TC69
guid: aa6518f7-c524-4d40-8b7b-f992c16d8ca5
verifies: [9a366435-86a6-40c5-85d5-1c4431c15014]
---*/
// Change Case of CHG16: reads the Observer report the consumer passes in; it launches nothing.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// null: the supplier has not confirmed the guid of its Case, so the block is UNKNOWN.
const supplierCase: string | null = null;

test('TC69 verifies BLK2', context => {
  observedGreen(context, supplierCase, 'BOOTS_CHG16_BLK2_REPORT');
});
