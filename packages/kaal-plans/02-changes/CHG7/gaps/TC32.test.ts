/*---
id: TC32
guid: 30d0f6de-86cc-41d2-bebe-210569f36732
verifies: [32e8353c-c625-430b-a8f6-3d7d2bb52f14]
---*/
// Change Case of GAP1: AGENTS.md exists at the package root and is shipped.
// RED at PLAN: the package has no AGENTS.md yet (CHG7).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from '../../../11-requirements/conformance.ts';

test('GAP1: the package has an AGENTS.md and ships it', () => {
  assert.ok(existsSync(join(own, 'AGENTS.md')), 'AGENTS.md exists');
  assert.ok((JSON.parse(readFileSync(join(own, 'package.json'), 'utf8')).files as string[]).includes('AGENTS.md'), 'files lists it');
});
