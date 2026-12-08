/*---
id: TC448
guid: 3ab9ac51-0314-4280-94b2-0d130298e50b
verifies: [475c0bf3-9135-4ae2-bcf3-5b8da176cd37]
---*/
// Block Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', '..', '..', '..', '..');

test('BLK3: standard on main', () => {
  assert.ok(existsSync(join(root, 'engineering/.kaal/wiring/workflows/standard.md')));
});
