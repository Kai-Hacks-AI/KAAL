/*---
id: TST35
guid: c38d037c-be86-479a-9db5-19d041d07dd1
verifies: [51ddd026-3a2a-4a50-b480-6d5c3370de9a]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G8 is closed', () => assertGapClosed('G8-deterministic-and-nothing-invented.md'));
