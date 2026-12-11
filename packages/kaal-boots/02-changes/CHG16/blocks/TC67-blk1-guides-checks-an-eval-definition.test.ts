/*---
id: TC67
guid: afe9ae37-55f6-42ce-9998-103ab4fe3421
verifies: [37792bc5-5354-4442-ad25-70c6e9c23d56]
---*/
// Change Case of CHG16: reads the Observer report the consumer passes in; it launches nothing.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// null: the supplier has not confirmed the guid of its Case, so the block is UNKNOWN.
const supplierCase: string | null = null;

test('TC67 verifies BLK1', context => {
  observedGreen(context, supplierCase, 'BOOTS_CHG16_BLK1_REPORT');
});
