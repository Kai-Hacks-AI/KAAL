/*---
id: TST33
guid: d081bbcb-c360-4ac0-92d7-318b125fee37
verifies: [6dbfb69b-33bc-4707-9e66-78dc34d1dfb6]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G6 is closed', () => assertGapClosed('G6-versioned-report.md'));
