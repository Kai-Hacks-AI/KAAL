/*---
id: TST31
guid: 21ae9784-1eaf-4c23-bd71-1fe37eb0f15f
verifies: [7a1e41ce-46ca-46ad-b224-3161e0a8883c]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G4 is closed', () => assertGapClosed('G4-ordinary-test-files.md'));
