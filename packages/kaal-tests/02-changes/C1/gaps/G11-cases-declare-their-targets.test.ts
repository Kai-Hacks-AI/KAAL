/*---
id: T-G11
guid: 9bf58642-cebb-4ca3-a572-d6dd8ab880de
verifies: [743c3b49-abfd-48c6-bb23-3ce898b1c5a1]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G11 is closed', () => assertGapClosed('G11-cases-declare-their-targets.md'));
