/*---
id: TC447
guid: 28463b80-ce3c-41bf-be71-d130afa1044d
verifies: [b65920a3-f5b5-4019-937f-f59cfda392f9]
---*/
// Block Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', '..', '..', '..', '..');

test('BLK2: hosts on main', () => {
  assert.ok(existsSync(join(root, 'packages/kaal-hosts/package.json')));
});
