/*---
id: TC302
guid: f521fc61-173a-4c7f-b1ca-0a34c2ff79e2
verifies: [a09f326b-1ee6-4d11-a9ee-78afb1e2a093]
---*/
// Change-only Case of CHG1: it dies with the Change. The owner of the need may adopt or replace it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { supplierText } from './support.ts';

test('BLK2: SHARES supplies the common help', () => {
  assert.match(supplierText(), /\bhelp\b/i);
});
