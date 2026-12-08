/*---
id: TC43
guid: 5d42d9c7-a29c-4362-b7f7-e66f30d999a1
verifies: [2d8d8b6f-3010-4815-9525-8796c034c087]
---*/
// Change Case of CHG11: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as hosts from '@kaihacksai/kaal-hosts';

test('TC43 verifies GAP1: the library exposes the functions BOOTS named', () => {
  for (const name of ['resolveWorkspacePath', 'pathKind', 'sameTree', 'placeTree', 'readText', 'appendLineOnce', 'withLock', 'relativeLink', 'ensureDirectory', 'realPath', 'packageResource']) assert.equal(typeof (hosts as Record<string, unknown>)[name], 'function', `${name} is not exported`);
});
