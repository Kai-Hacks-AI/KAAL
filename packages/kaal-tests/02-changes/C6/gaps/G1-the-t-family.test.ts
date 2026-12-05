/*---
id: TC54
guid: 4ade029c-fce1-43b5-af7f-de8c40617c24
verifies: [a849268b-178d-4aab-8ad6-661d7d393948]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C6.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G1 is closed', () => assertGapClosed('G1-the-t-family.md'));
