/*---
id: TC50
guid: 5791e7fa-b646-417e-9ea1-a904fdaa8651
verifies: [ff1b194b-692c-42a4-8da8-553c5445b06f]
---*/
// Change Case of CHG13: reads the Observer report the consumer passes in; it launches nothing.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// null: SHARES has not confirmed the guid of its Case for the self-check interface, so the block is UNKNOWN.
const supplierCase: string | null = null;

test('TC50 verifies BLK1: SHARES offers the self-check interface', context => {
  observedGreen(context, supplierCase, 'BOOTS_CHG13_BLK1_REPORT');
});
