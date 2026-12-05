/*---
id: TC58
guid: 53c9580e-67be-475b-8513-5e2421202074
verifies: [2d6129a4-0707-471c-a914-e359850c4169]
---*/
// Change-only Case of CHG7: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own package, never with kaal-tests' output; whether the need is open is this Case's outcome.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

// KAAL_TESTS_SUPPLIER_ROOT names the folder that holds `packages/`; unset, it is the repository.
const repo = process.env.KAAL_TESTS_SUPPLIER_ROOT ?? join(import.meta.dirname, '..', '..', '..', '..', '..');

test('BLK2: BOOTS registers the commands of an installed package', () => {
  const dir = join(repo, 'packages', 'kaal-boots');
  assert.ok(existsSync(dir), 'kaal-boots has a package');
  const text = readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => !f.includes('node_modules') && /\.(md|ts|mjs|json)$/.test(f))
    .map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  assert.match(text, /kaal-tests[\s\S]{0,200}command|command[\s\S]{0,200}kaal-tests/i, 'the registry lists the kaal-tests commands');
});
