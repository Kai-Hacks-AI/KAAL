/*---
id: TC405
guid: f492a491-dbe1-49f9-b054-932ca5d9214b
verifies: [6831e065-ca14-426b-8184-b6aa4a7b2e65]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG1.
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

test('GAP5 is closed', () => assertGapClosed('GAP5-judgement-without-authority.md'));
