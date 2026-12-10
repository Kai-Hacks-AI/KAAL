/*---
id: TC58
guid: 1a3a08fc-1d45-4e13-9ac4-c9062792c271
verifies: [f0b49947-b69d-4022-8bd7-47a4d0ddbf6a]
---*/
// Change Case of CHG15: reads the Observer report the consumer passes in; it launches nothing.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// null: the supplier has not confirmed the guid of its Case, so the block is UNKNOWN.
const supplierCase: string | null = null;

test('TC58 verifies BLK1', context => {
  observedGreen(context, supplierCase, 'BOOTS_CHG15_BLK1_REPORT');
});
