/*---
id: TC28
guid: 01b9fb6a-6ee0-45c0-b0a1-e3332d2464c6
verifies: [25b1e410-1bf1-4ab7-bbb8-e6c8122fdb55]
---*/
// Change Case of GAP1: the scripts are declared and test:source does not descend into the fixtures, whose Cases are RED by design.
// RED at PLAN: the package declares neither script yet (CHG6).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

const scripts = (JSON.parse(readFileSync(join(own, 'package.json'), 'utf8')).scripts ?? {}) as Record<string, string>;

test('GAP1: both scripts are declared and test:source skips the fixtures', () => {
  assert.ok(scripts['test:source'] && scripts['test:changes'], 'both scripts are declared');
  assert.doesNotMatch(scripts['test:source'], /fixtures|\*\*/, 'test:source takes the Cases beside the requirements, not the fixtures below them');
});
