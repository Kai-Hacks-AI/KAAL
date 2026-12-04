/*---
id: TST28
guid: 9d995c37-77a5-4af8-a669-cff2230e0e47
verifies: [7e25cd4f-f22d-48ae-ae90-6109ea5de8ce]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G15 is closed', () => assertGapClosed('G15-case-id-standard.md'));
