/*---
id: TC439
guid: 29dfb635-04b0-4447-9b72-4beed02f35aa
verifies: [e9ce82b3-a826-4457-8ed5-de458f1638dc]
---*/
// Change Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binPath } from '../11-requirements/test-cases/support.ts';
import { existsSync } from 'node:fs';

test('GAP2: the delta exists', () => {
  const bin = binPath();
  assert.ok(bin && existsSync(bin), 'the built kaal-engineers command exists');
});
