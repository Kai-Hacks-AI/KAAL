/*---
id: TC54
guid: 07b1b65b-145c-4685-acca-1b67a5690db9
verifies: [a9846323-95c5-4bf3-bca6-d0fe8a956179]
---*/
// Change Case of CHG16: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC54 verifies GAP2: the package has the kaal-hosts bin and the library exports verifySelf', () => {
  assert.deepEqual(Object.keys(pkg.bin ?? {}), ['kaal-hosts']);
  assert.match(index, /\bverifySelf\b/);
});
