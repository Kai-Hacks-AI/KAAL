/*---
id: TC406
guid: ce9316cd-adff-4485-8a5d-019c43f374ba
verifies: [706b578e-1fe6-4d93-91df-50974a708985]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP6 is closed', () => assertGapClosed('GAP6-independence.md'));
