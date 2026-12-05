/*---
id: TC203
guid: 4a64d14b-4efe-4247-a24c-34915b857e53
verifies: [eb2d56f3-ff33-40e7-b704-344cbbd0e565]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP3 is closed', () => assertGapClosed('GAP3-check-unknown.md'));
