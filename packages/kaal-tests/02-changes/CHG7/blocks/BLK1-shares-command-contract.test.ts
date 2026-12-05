/*---
id: TC57
guid: 3de6219c-26df-4941-a5c0-fd50be524c4e
verifies: [d970bd4c-1176-4408-8f46-13e38b1defbc]
---*/
// Change-only Case of CHG7: it dies with the Change. The owner of the need may adopt or replace it.
// It checks the need on the supplier's own package, never with kaal-tests' output; whether the need is open is this Case's outcome.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

// KAAL_TESTS_SUPPLIER_ROOT names the folder that holds `packages/`; unset, it is the repository.
const repo = process.env.KAAL_TESTS_SUPPLIER_ROOT ?? join(import.meta.dirname, '..', '..', '..', '..', '..');

test('BLK1: SHARES declares the command contract', () => {
  const dir = join(repo, 'packages', 'kaal-shares');
  assert.ok(existsSync(dir), 'kaal-shares has a package');
  const text = readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => !f.includes('node_modules') && /\.(md|ts|mjs|json)$/.test(f))
    .map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  assert.match(text, /exit code/i, 'the package declares exit codes');
});
