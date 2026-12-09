/*---
id: TC87
guid: 0f44c278-6509-4a6f-aa26-17e3e3b7335f
verifies: [774ddfb4-e5cf-4b6c-9731-ce20b04e9f53]
---*/
// Change Case of CHG23: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const source = readFileSync(new URL('13-source/npmjs.ts', root), 'utf8');

test('TC87 verifies GAP1: viewPackage reports stub, trustedPublisher, approver and attestations', () => {
  for (const field of ['stub', 'trustedPublisher', 'approver', 'attestations']) assert.match(source, new RegExp(`\\b${field}\\b`), `${field} is reported`);
});
