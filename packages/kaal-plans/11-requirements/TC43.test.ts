/*---
id: TC43
guid: 3ed9706b-d261-4650-b07e-72cf0833b52b
verifies: [b089e1d1-d2a3-4220-8d72-aa0a158abc72]
---*/
// The package declares SHARES as a dependency and holds no copy of it (REQ18). It reads the manifest and the tree; it installs nothing.
// RED at PLAN: no dependency is declared yet (CHG11).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const manifest = JSON.parse(readFileSync(join(own, 'package.json'), 'utf8'));

test('TC43: dependencies names @kaihacksai/kaal-shares at an exact version', () => {
  assert.match(String(manifest.dependencies?.['@kaihacksai/kaal-shares']), /^\d+\.\d+\.\d+(-[\w.]+)?$/);
});

test('TC43: no copy of SHARES is bundled or vendored', () => {
  assert.ok(!manifest.bundleDependencies && !manifest.bundledDependencies, 'no bundled dependency');
  assert.ok(!existsSync(join(own, 'vendor')), 'no vendor folder');
});
