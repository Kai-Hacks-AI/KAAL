/*---
id: TC201
guid: db9d1442-5336-42bc-8191-9a3baa4bbe8b
verifies: [3ee89a65-9a12-48bd-923d-6094b4f14c5e]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP1 is closed', () => assertGapClosed('GAP1-check-pass.md'));
