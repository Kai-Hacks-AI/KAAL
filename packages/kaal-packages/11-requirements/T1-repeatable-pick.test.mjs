/*---
id: TC1
guid: 44759b23-2342-4849-84a6-6cbbdff8462c
verifies: [c474d588-66e8-4172-86d6-8fe3ceece7f3]
---*/
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { setup } from './fixtures/pick-pack.mjs';

test('TC1 verifies REQ1: two clean Picks produce identical dist contents', context => {
  const { pick } = setup(context);
  const first = pick('first');
  const second = pick('second');
  for (const result of [first, second]) {
    assert.equal(result.dist, join(dirname(result.handoff), 'dist'));
    assert.deepEqual(readdirSync(result.dist).sort(), ['LICENSE', 'README.md', 'identity.json', 'index.js', 'package.json']);
  }
  assert.equal(first.contentIntegrity, second.contentIntegrity);
  assert.deepEqual(first.files, second.files);
});
