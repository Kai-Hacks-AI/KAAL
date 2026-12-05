/*---
id: TC205
guid: fc396a62-5e97-46f4-b19f-40b13d86bfe2
verifies: [b5908b06-fb31-4a6d-9a86-73b921ecdb77]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP5 is closed', () => assertGapClosed('GAP5-independence.md'));
