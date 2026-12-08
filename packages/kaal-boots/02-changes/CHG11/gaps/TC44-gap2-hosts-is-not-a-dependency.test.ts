/*---
id: TC44
guid: e2fac196-a7c3-4e52-be4d-1ebaf3c2971b
verifies: [cdb00c0f-8aa0-42e6-94aa-ce683b87dd71]
---*/
// Change Case of CHG11: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const manifest = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'));
const hosts = '@kaihacksai/kaal-hosts';

test('TC44 verifies GAP2: HOSTS is a dependency by the plain version npmjs serves, bundled, and resolved from npmjs', () => {
  assert.match(manifest.dependencies?.[hosts] ?? '', /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, 'a plain version, not a file:, link: or range spec');
  assert.ok((manifest.bundleDependencies ?? manifest.bundledDependencies ?? []).includes(hosts), 'bundled, so the Skill carries it');
  const lock = JSON.parse(readFileSync(new URL('../../../package-lock.json', import.meta.url), 'utf8'));
  const resolved: string = lock.packages?.['node_modules/@kaihacksai/kaal-hosts']?.resolved ?? '';
  assert.match(resolved, /^https:\/\/registry\.npmjs\.org\//, 'the lockfile resolves it from npmjs, not from vendor/');
});
