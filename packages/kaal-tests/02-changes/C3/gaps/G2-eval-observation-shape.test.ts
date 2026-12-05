/*---
id: TC41
guid: 2bc213c8-6dad-44f9-9c42-1241657b3232
verifies: [c8d4f4b5-696f-4ea0-90d1-20b7cae29475]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C3.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G2 is closed', () => assertGapClosed('G2-eval-observation-shape.md'));
