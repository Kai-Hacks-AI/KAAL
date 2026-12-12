/*---
id: TC647
guid: 64ccaa30-d1db-480e-8ea9-a3d5651b14f4
verifies: [8b22c9e9-262f-47e8-a440-e6d8273bdd9e]
---*/
// Change Test Case of CHG52: it dies with the Change. It reads the hook source as data and runs nothing.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const src = readFileSync(new URL('../../../../13-source/githooks/pre-push', import.meta.url), 'utf8');
const code = src.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');

test('GAP2: the hook reaches TESTS through tests-bin.sh only', () => {
  assert.match(code, /tests-bin\.sh/);
  assert.doesNotMatch(code, /packages\/[\w-]+\/(skills|13-source)\//, 'no path into a package source');
});
test('GAP2: the hook runs no test runner of its own', () => {
  assert.doesNotMatch(code, /node\s+--test|\bnpm\s+(run\s+)?test\b|\bnpx\b|\bjest\b|\bvitest\b/);
});
