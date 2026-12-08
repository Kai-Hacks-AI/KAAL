/*---
id: TC445
guid: a85ce59f-59dd-4cd5-981b-0d1936d6927e
verifies: [8c0dd4ba-2849-4e7f-bb1b-92e59ad65147]
---*/
// Change Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binPath } from '../11-requirements/test-cases/support.ts';
import { existsSync } from 'node:fs';

test('GAP8: the delta exists', () => {
  const bin = binPath();
  assert.ok(bin && existsSync(bin), 'the built kaal-engineers command exists');
});
