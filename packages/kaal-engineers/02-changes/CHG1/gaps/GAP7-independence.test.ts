/*---
id: TC444
guid: 1411a59f-dd34-4d71-9729-ef706fd78147
verifies: [665bc37f-d205-4662-beae-6cf11616a586]
---*/
// Change Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binPath } from '../11-requirements/test-cases/support.ts';
import { existsSync } from 'node:fs';

test('GAP7: the delta exists', () => {
  const bin = binPath();
  assert.ok(bin && existsSync(bin), 'the built kaal-engineers command exists');
});
