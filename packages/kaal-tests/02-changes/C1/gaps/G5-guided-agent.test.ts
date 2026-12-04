/*---
id: TST32
guid: c0e2af47-faa7-40d8-ba2d-8d79dbc75247
verifies: [ab0874d3-fe86-448e-9b1f-97c6f93dd26b]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// The gap is open while a target Case for its targets is RED, or a target has no Case.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('G5 is closed', () => assertGapClosed('G5-guided-agent.md'));
