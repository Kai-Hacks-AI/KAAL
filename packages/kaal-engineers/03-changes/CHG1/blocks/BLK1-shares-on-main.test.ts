/*---
id: TC446
guid: ea13d157-11ca-40ad-ab08-30c86ed5a9d0
verifies: [35eb44b0-4833-46f4-8856-34095777b879]
---*/
// Block Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', '..', '..', '..', '..');

test('BLK1: shares on main', () => {
  assert.ok(existsSync(join(root, 'packages/kaal-shares/package.json')));
});
