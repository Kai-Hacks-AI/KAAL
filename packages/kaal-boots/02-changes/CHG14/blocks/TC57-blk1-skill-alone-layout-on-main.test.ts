/*---
id: TC57
guid: c9c554c7-7ef0-4a0e-84fb-de300614a68c
verifies: [6f804259-18c2-4bfa-b0ba-ea7dffd23a50]
---*/
// Change Case of CHG14: reads the Observer report the consumer passes in; it launches nothing.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// null: the supplier has not confirmed the guid of its Case, so the block is UNKNOWN.
const supplierCase: string | null = null;

test('TC57 verifies BLK1', context => {
  observedGreen(context, supplierCase, 'BOOTS_CHG14_BLK1_REPORT');
});
