/*---
id: TC204
guid: 621fd34e-0697-4709-9431-db3e15912746
verifies: [493bbf3f-b6e5-4eee-b1bd-c619839b623e]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP4 is closed', () => assertGapClosed('GAP4-result-contract.md'));
