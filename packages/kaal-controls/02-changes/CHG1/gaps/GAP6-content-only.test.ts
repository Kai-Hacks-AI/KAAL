/*---
id: TC206
guid: 47cec398-8366-4d63-8906-c8be2f29c475
verifies: [24af8367-3963-49e8-96ff-28ae26cff392]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP6 is closed', () => assertGapClosed('GAP6-content-only.md'));
