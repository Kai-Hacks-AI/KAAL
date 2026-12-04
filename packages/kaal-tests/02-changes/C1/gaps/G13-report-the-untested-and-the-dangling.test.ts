/*---
id: T-G13
guid: bf769b0d-824d-4004-ab59-f3991b153d9d
verifies: [b1ef97ce-5ee9-4481-ab3a-41d131855110]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G13 is closed', () => assertGapClosed('G13-report-the-untested-and-the-dangling.md'));
