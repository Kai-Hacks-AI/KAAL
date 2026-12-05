/*---
id: TC403
guid: 6e087ca4-b0b8-4f18-985b-5acfb5954acc
verifies: [3fdfa8a8-fcfd-471a-9d98-9a0902f90088]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP3 is closed', () => assertGapClosed('GAP3-inconclusive-evidence.md'));
