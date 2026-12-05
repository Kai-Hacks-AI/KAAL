/*---
id: TC202
guid: 9e8ac10b-9fa3-4767-a4e9-f83bdee9e651
verifies: [b7f20265-c5df-4165-b4f1-c82d764705ce]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP2 is closed', () => assertGapClosed('GAP2-check-fail.md'));
