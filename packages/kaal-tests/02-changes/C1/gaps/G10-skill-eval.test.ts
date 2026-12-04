/*---
id: TST23
guid: 95dcde0d-f9b3-48b8-8ebc-87e0a3aa7a6e
verifies: [43f68164-b757-41d4-8f36-bce4ff3e8c0e]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G10 is closed', () => assertGapClosed('G10-skill-eval.md'));
