/*---
id: TC407
guid: c687d5ac-6096-4814-9105-348d16ad8a2d
verifies: [1d9ccb60-b84f-49ac-8e58-c5d1cb226de3]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP7 is closed', () => assertGapClosed('GAP7-deterministic-output.md'));
