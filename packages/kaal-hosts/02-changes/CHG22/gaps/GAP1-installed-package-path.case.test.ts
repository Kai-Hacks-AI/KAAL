/*---
id: TC79
guid: 073bd116-21f9-4d4a-8f62-9469575709d0
verifies: [2503baab-0871-4fa9-842c-45771cbb2cdc]
---*/
// Change Case of CHG22: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const index = readFileSync(new URL('13-source/index.ts', root), 'utf8');

test('TC79 verifies GAP1: the public library exports installedPackagePath', () => {
  assert.match(index, /\binstalledPackagePath\b/);
});
