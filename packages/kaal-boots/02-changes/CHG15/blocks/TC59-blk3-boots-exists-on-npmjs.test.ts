/*---
id: TC59
guid: 67fd481a-15a5-48e8-802f-9397d5c0176f
verifies: [41b1d196-2f2e-405b-a537-385b92e1b6d3]
---*/
// Change Case of CHG15: reads the Observer report the consumer passes in; it launches nothing.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// null: the supplier has not confirmed the guid of its Case, so the block is UNKNOWN.
const supplierCase: string | null = null;

test('TC59 verifies BLK2', context => {
  observedGreen(context, supplierCase, 'BOOTS_CHG15_BLK2_REPORT');
});
