/*---
id: TC90
guid: bd30938c-8586-4f68-937a-33f554342bb7
verifies: [b369b65e-6af7-4ad4-8f6e-1707757b78db]
---*/
// Change Case of CHG24: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);

test('TC90 verifies GAP1: findMachinery is exported and `kaal-hosts verify standard` exists', () => {
  assert.match(readFileSync(new URL('13-source/index.ts', root), 'utf8'), /\bfindMachinery\b/, 'findMachinery is a public export');
  assert.match(readFileSync(new URL('13-source/bin.ts', root), 'utf8'), /verify standard/, 'the command is in the help and handled');
});
