/*---
id: TC48
guid: d5840eb8-0b69-4d65-8bf6-3b57f99e92bb
verifies: [43ac7976-ad5b-4ced-82ec-8b6b8e443f11]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C4.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G1 is closed', () => assertGapClosed('G1-the-case-standard.md'));
