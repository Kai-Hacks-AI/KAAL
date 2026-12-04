/*---
id: TST29
guid: e7994844-493d-454f-8e59-e6db098eff4f
verifies: [eed4143d-4640-4cd0-9a67-204d44436833]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G2 is closed', () => assertGapClosed('G2-green-red-unknown.md'));
