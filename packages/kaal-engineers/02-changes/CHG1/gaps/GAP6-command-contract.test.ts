/*---
id: TC443
guid: 119d3379-6357-4e1a-b511-ed0ecd18a08b
verifies: [50595431-7a20-4eed-9a47-8dc8bdf03654]
---*/
// Change Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binPath } from '../11-requirements/test-cases/support.ts';
import { existsSync } from 'node:fs';

test('GAP6: the delta exists', () => {
  const bin = binPath();
  assert.ok(bin && existsSync(bin), 'the built kaal-engineers command exists');
});
