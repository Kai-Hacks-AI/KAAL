/*---
id: T-G14
guid: f936d415-25c0-47ae-9632-ebfeef8b55d9
verifies: [0c804155-24be-4b29-8be8-e33b6791b570]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G14 is closed', () => assertGapClosed('G14-observer-interface.md'));
