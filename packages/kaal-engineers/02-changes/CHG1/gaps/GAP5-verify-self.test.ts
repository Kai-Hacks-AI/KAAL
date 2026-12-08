/*---
id: TC442
guid: d10117de-78bd-4151-9a2a-be2196deb8dd
verifies: [7b14137a-4eb3-4ae9-ba09-51601e5f37ff]
---*/
// Change Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binPath } from '../11-requirements/test-cases/support.ts';
import { existsSync } from 'node:fs';

test('GAP5: the delta exists', () => {
  const bin = binPath();
  assert.ok(bin && existsSync(bin), 'the built kaal-engineers command exists');
});
