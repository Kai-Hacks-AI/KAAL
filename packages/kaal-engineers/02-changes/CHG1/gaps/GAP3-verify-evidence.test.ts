/*---
id: TC440
guid: 5944364e-ce1a-40a1-be95-659722e20707
verifies: [8b5c1f7c-45d8-4ff7-a0ff-8b3291553a0e]
---*/
// Change Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binPath } from '../11-requirements/test-cases/support.ts';
import { existsSync } from 'node:fs';

test('GAP3: the delta exists', () => {
  const bin = binPath();
  assert.ok(bin && existsSync(bin), 'the built kaal-engineers command exists');
});
