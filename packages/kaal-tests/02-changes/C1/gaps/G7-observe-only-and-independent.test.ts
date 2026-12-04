/*---
id: TST34
guid: 65c28eda-e373-40f9-aa4b-5f75cf6e9994
verifies: [d0625e11-ad78-40a2-95cc-e66e4e7522b6]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G7 is closed', () => assertGapClosed('G7-observe-only-and-independent.md'));
