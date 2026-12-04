/*---
id: TST22
guid: 34035402-2704-4c9b-8e87-16a07cc1473e
verifies: [1adb06bc-285c-4eea-bdf3-962ba4164476]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G1 is closed', () => assertGapClosed('G1-observe-every-outcome.md'));
