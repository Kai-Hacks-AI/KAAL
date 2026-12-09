/*---
id: TC68
guid: ed4d2b75-34a2-4998-beef-713cde0116d9
verifies: [4b5604c9-919f-4dd2-a28b-c4c83a551ba2]
---*/
// Change Case of CHG20: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC68 verifies GAP3: the public library exports makeTempDir, systemTempDir, removeTree', () => {
  assert.match(index, /\bmakeTempDir\b/);
  assert.match(index, /\bsystemTempDir\b/);
  assert.match(index, /\bremoveTree\b/);
});
