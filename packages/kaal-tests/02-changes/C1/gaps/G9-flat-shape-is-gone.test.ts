/*---
id: T-G9b
guid: 23177802-0d90-46b7-9337-9040f1a358f0
verifies: [03cebd66-1470-4621-a976-cacee619758c]
---*/
// Pass criterion: The flat skills/ and test/ shape and consumer.test.mjs are gone from the package root. This only tests the move and ceases when C1 is done.
// Change Case: it lives in the Change, verifies the gap and dies with C1. Written first and RED.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
test('the flat shape is gone', () => {
  assert.equal(existsSync(join(pkg, 'skills')), false);
  assert.equal(existsSync(join(pkg, 'test', 'consumer.test.mjs')), false);
});
