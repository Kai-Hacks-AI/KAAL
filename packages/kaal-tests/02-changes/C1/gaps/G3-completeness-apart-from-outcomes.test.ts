/*---
id: TST30
guid: 961826b8-3f9d-471a-8760-97206819cd63
verifies: [a6295acf-1c09-4418-95ff-20a9aeb38d77]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G3 is closed', () => assertGapClosed('G3-completeness-apart-from-outcomes.md'));
