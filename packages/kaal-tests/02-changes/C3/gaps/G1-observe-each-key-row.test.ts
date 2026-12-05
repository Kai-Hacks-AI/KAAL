/*---
id: TC40
guid: 82e17696-04a9-4abe-b3db-c0326b4f9855
verifies: [2ef070bb-e6f3-4324-922c-3ec89f670971]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C3.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G1 is closed', () => assertGapClosed('G1-observe-each-key-row.md'));
