/*---
id: TC62
guid: e40b6918-78c7-43af-8264-192e51f6cda8
verifies: [97bfcf07-6186-4d6e-9b9a-99419e7bdb80]
---*/
// Change Case of CHG19: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const tsconfig = readFileSync(new URL('tsconfig.json', root), 'utf8');

test('TC62 verifies GAP1: the build emits declarations and exports names them', () => {
  assert.match(tsconfig, /"declaration"\s*:\s*true/);
  assert.ok(pkg.exports['.'].types, 'exports["."].types is declared');
});
