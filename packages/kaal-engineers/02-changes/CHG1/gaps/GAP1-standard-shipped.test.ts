/*---
id: TC438
guid: 4d6cdae5-ace8-4152-8b12-91181eff0481
verifies: [c89c267f-d08e-402c-8384-6ecc738dd194]
---*/
// Change Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binPath } from '../11-requirements/test-cases/support.ts';
import { existsSync } from 'node:fs';

test('GAP1: the delta exists', () => {
  const bin = binPath();
  assert.ok(bin && existsSync(bin), 'the built kaal-engineers command exists');
});
