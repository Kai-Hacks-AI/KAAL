/*---
id: TC401
guid: 510263f9-2bd5-4b11-8fe5-9f69fa3d1a91
verifies: [3d2ec9d5-2b9e-4a1b-ba97-e85506e4134d]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP1 is closed', () => assertGapClosed('GAP1-exit-codes.md'));
