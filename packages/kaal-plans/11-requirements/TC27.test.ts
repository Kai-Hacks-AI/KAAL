/*---
id: TC27
guid: d0557a11-9581-41cf-9444-31285dbc5e07
verifies: [8785e3af-3f06-43d3-8bbe-2509727da5d2]
---*/
// The package declares test:source and test:changes (REQ13). It reads the declaration and runs no script.
// RED at PLAN: the package declares neither script yet (CHG6).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const scripts = (JSON.parse(readFileSync(join(own, 'package.json'), 'utf8')).scripts ?? {}) as Record<string, string>;

test('TC27: test:source covers the requirement Cases and not the Changes', () => {
  assert.ok(scripts['test:source'], 'test:source is declared');
  assert.match(scripts['test:source'], /11-requirements/);
  assert.doesNotMatch(scripts['test:source'], /02-changes/);
});

test('TC27: test:changes covers the Cases under the changes folder', () => {
  assert.ok(scripts['test:changes'], 'test:changes is declared');
  assert.match(scripts['test:changes'], /02-changes/);
});
