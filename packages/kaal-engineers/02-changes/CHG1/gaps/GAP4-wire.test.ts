/*---
id: TC441
guid: bfd02d8c-c201-4ed4-bcf7-94bbb7efb0ed
verifies: [dcc4ae0a-df79-4428-b7c7-0816720fabde]
---*/
// Change Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binPath } from '../11-requirements/test-cases/support.ts';
import { existsSync } from 'node:fs';

test('GAP4: the delta exists', () => {
  const bin = binPath();
  assert.ok(bin && existsSync(bin), 'the built kaal-engineers command exists');
});
