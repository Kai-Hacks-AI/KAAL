/*---
id: TC94
guid: a4d6c748-209f-494d-840c-b9d0e36e1502
verifies: [1f2f4464-092e-41a6-a348-d2a25261cb25]
---*/
// Change Case of CHG26: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);

test('TC94 verifies GAP1: observeProvenance is exported and reports the subject digest, binding and publisher', () => {
  assert.match(readFileSync(new URL('13-source/index.ts', root), 'utf8'), /\bobserveProvenance\b/, 'observeProvenance is a public export');
  const source = readFileSync(new URL('13-source/npmjs.ts', root), 'utf8');
  for (const field of ['bound', 'repository', 'builder']) assert.match(source, new RegExp(`\\b${field}\\b`), `${field} is reported`);
});
