/*---
id: TC301
guid: e1bcc0dd-9d80-448a-8a88-adaacbeaf341
verifies: [46324366-4ee7-4a13-a196-eea7b39dbdbf]
---*/
// Change-only Case of CHG1: it dies with the Change. The owner of the need may adopt or replace it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { supplierText } from './support.ts';

test('BLK1: SHARES supplies the common result contract', () => {
  const text = supplierText();
  for (const name of ['createResult', 'serialize', 'exitCodeOf', 'kaal-shares/result@1']) assert.ok(text.includes(name), `SHARES supplies ${name}`);
});
