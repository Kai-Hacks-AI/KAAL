/*---
id: TC65
guid: 1e9a619a-19d0-4c23-982d-9a624fc6fc1e
verifies: [4ea26255-287d-48f2-b366-48c14bfb6f79]
---*/
// Change Case of CHG14: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));

test('TC65 verifies GAP2: the lockfile names no local tarball and vendor/ is gone', () => {
  const lock = readFileSync(root + 'package-lock.json', 'utf8');
  assert.doesNotMatch(lock, /"resolved": "file:/);
  assert.equal(existsSync(root + 'vendor'), false);
});
