/*---
id: T-G12
guid: 770567c5-a5ad-47e0-9372-12684acf628a
verifies: [50914a1b-99cb-4dbf-bd51-47ecb9d6457b]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G12 is closed', () => assertGapClosed('G12-trace-a-target-to-its-cases.md'));
