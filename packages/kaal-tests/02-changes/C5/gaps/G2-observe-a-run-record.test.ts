/*---
id: TC52
guid: d800fc60-e456-4440-a4f5-c5d04882ed8c
verifies: [d6d27d23-e50a-4e3d-b63b-0ffee16b6b5f]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C5.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G2 is closed', () => assertGapClosed('G2-observe-a-run-record.md'));
