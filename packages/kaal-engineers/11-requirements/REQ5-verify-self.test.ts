/*---
id: TC434
guid: 28d220ad-b7e2-48bb-9a95-a96315873dbc
verifies: [4a2c8202-2148-4e9e-9afc-8d88b66d8706]
---*/
// Target Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './support.ts';

test('REQ5: verify self', () => {
  const r = run(['verify', 'self']);
  assert.equal(r.status, 0);
  assert.equal(r.result.outcome, 'PASS');
});
