/*---
id: T-B2
guid: e0710d54-ad2a-4cec-870b-c181ce29104e
verifies: [8d7bbe92-acec-4e69-b3fd-21dfa9ad345c]
---*/
// Change-only Case of C1: it dies with the Change. The owner of the need may adopt or replace it.
// RED while the need is unmet. Met when: A reference that declares the Change container exists in the repository outside kaal-plans, marked `declares: [change-container, element-identity, case-placement]` in its frontmatter, and kaal-plans' Cases locate gaps and prerequisites through it instead of the interim assumption in their fixture.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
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

test('B2: a Change container reference exists outside kaal-plans and the fixture no longer assumes it', () => {
  const others = readdirSync(packages).filter((n) => join(packages, n) !== pkg);
  const declared = others.flatMap((n) => files(join(packages, n))).filter((f) => f.endsWith('.md') &&
    /^declares:\s*\[[^\]]*change-container[^\]]*element-identity[^\]]*case-placement/m.test(readFileSync(f, 'utf8').slice(0, 600)));
  assert.ok(declared.length > 0, 'a reference declares change-container, element-identity and case-placement');
  const fixture = join(pkg, '11-requirements', 'test-cases', 'conformance.ts');
  assert.ok(existsSync(fixture) && !/Interim assumption/.test(readFileSync(fixture, 'utf8')), 'the fixture reads the container through the reference');
});
