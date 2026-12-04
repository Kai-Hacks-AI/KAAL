/*---
id: T-B2
guid: 8d427c3d-5f48-4723-a68f-21dde0186af4
verifies: [55df457c-8ee4-4ef5-a3ce-43e8500ef766]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// RED while the block is unmet: it checks exactly the block's "Met when".
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const packages = join(pkg, '..');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules') return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test('B2: a reference declaring planning-content exists outside kaal-changes', () => {
  const others = readdirSync(packages).filter((n) => join(packages, n) !== pkg);
  const declared = others.flatMap((n) => files(join(packages, n))).filter((f) => f.endsWith('.md') &&
    /^declares:\s*\[[^\]]*planning-content/m.test(readFileSync(f, 'utf8').slice(0, 600)));
  assert.ok(declared.length > 0, 'a reference declares planning-content');
});
