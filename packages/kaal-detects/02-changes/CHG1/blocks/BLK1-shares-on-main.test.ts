/*---
id: TC810
guid: 81bfa6ac-78d0-41ca-8c4b-3e1f6a7cc63c
verifies: [0cdec7ab-41ff-4e6c-bb3e-aa25064e829e]
---*/
// Block Case in the Change: it observes the repository only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

test('BLK1: kaal-shares is on main', () => {
  assert.ok(existsSync(join(import.meta.dirname, '..', '..', '..', '..', 'kaal-shares', 'package.json')));
});
