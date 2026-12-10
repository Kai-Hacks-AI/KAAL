/*---
id: TC27
guid: 598e7a0f-b44e-495a-a9cd-e02d46b6afb5
verifies: [c47a255a-d7bd-41a7-ac5e-0b8999b8056f]
---*/
// Change Test Case of CHG10: it verifies the delta of GAP1 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the check component documents the foreign guid.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('TC27: the check component documents the REQ19 fact and that a foreign guid is never resolved', () => {
  const text = readFileSync(join(pkg, '12-architecture', 'components', 'check.md'), 'utf8');
  assert.ok(text.includes('REQ19'), 'it names REQ19');
  assert.ok(text.includes('never resolved'), 'it states that the foreign guid is never resolved');
});
