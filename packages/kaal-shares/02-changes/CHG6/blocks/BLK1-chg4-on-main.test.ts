/*---
id: TC438
guid: eb6b0e75-a671-400f-9f0c-f507f34cc39a
verifies: [e77c4f88-38c2-419f-ad7f-4145b7f6950c]
---*/
// Block Case in the Change. It observes that CHG4's requirement REQ19 exists on this tree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

test('BLK1: CHG4 is on main', () => {
  const a = join(pkg, '02-changes', 'CHG4', '11-requirements', 'REQ19.md');
  const b = join(pkg, '11-requirements', 'REQ19.md');
  assert.ok(existsSync(a) || existsSync(b), 'REQ19 exists');
});
