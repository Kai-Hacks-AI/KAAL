/*---
id: TST36
guid: 98981662-b5d1-4320-ba83-7988ec669844
verifies: [03cebd66-1470-4621-a976-cacee619758c]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with C1.
// Open while a target Case for its targets is RED, or while the removal check fails.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { assertGapClosed } from './support.ts';

const pkg = join(import.meta.dirname, '..', '..', '..');
test('G9 is closed: targets are GREEN and the flat shape is gone', () => {
  assertGapClosed('G9-package-skeleton.md');
  assert.equal(existsSync(join(pkg, 'skills')), false, 'the flat skills/ is gone');
  assert.equal(existsSync(join(pkg, 'test', 'consumer.test.mjs')), false, 'consumer.test.mjs is retired');
});
