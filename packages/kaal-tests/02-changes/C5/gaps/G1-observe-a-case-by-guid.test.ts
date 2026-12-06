/*---
id: TC50
guid: 851be326-742d-4043-8055-74debefbaa66
verifies: [e8c9f89a-b117-49d0-a50d-1d4f7e96adc4]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C5.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G1 is closed', () => assertGapClosed('G1-observe-a-case-by-guid.md'));
