/*---
id: TC63
guid: a93fbc6b-63cc-4154-9f72-570fdba33345
verifies: [ce6a5f4e-8fff-4071-a2b1-687aa1540f62]
---*/
// Change Case of CHG15: reads the Observer report the consumer passes in; it launches nothing.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

// null: the supplier has not confirmed the guid of its Case, so the block is UNKNOWN.
const supplierCase: string | null = null;

test('TC63 verifies BLK3', context => {
  observedGreen(context, supplierCase, 'BOOTS_CHG15_BLK3_REPORT');
});
