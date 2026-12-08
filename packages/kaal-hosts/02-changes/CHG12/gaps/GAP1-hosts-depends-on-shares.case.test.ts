/*---
id: TC44
guid: bb793178-1c71-4a6a-b437-06b0ea37b410
verifies: [b26f4ac1-1dd6-4e50-92fe-fcf18a833ef6]
---*/
// Change Case of CHG12: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
const pkg = JSON.parse(readFileSync(fileURLToPath(new URL('../../../package.json', import.meta.url)), 'utf8'));
test('TC44 verifies GAP1: HOSTS has no bin and names no KAAL package in any dependency field', () => {
  assert.equal(pkg.bin, undefined);
  const named = ['dependencies', 'peerDependencies', 'optionalDependencies'].flatMap((field) => Object.keys(pkg[field] ?? {})).concat(pkg.bundleDependencies ?? [], pkg.bundledDependencies ?? []);
  assert.deepEqual(named.filter((n) => n.startsWith('@kaihacksai/')), []);
});
