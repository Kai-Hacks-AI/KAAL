/*---
id: TC45
guid: 5460db28-a9ee-4644-8913-a74abdeec8ac
verifies: [0adf0dd6-3ebd-432e-81a1-7cc6f1501811]
---*/
// Target Case for REQ6: HOSTS is a library with exactly one command (kaal-hosts verify self) and no KAAL package. It outlives CHG12 and reads only the package and its source.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const sources = readdirSync(join(root, '13-source'), { recursive: true }).map(String).filter((f) => /\.(ts|mjs|js)$/.test(f));
test('TC45 verifies REQ6: no bin but kaal-hosts, and no dependency field names a KAAL package', () => {
  assert.deepEqual(Object.keys(pkg.bin ?? {}), ['kaal-hosts']);
  const named = ['dependencies', 'peerDependencies', 'optionalDependencies', 'devDependencies'].flatMap((field) => Object.keys(pkg[field] ?? {})).concat(pkg.bundleDependencies ?? [], pkg.bundledDependencies ?? []);
  assert.deepEqual(named.filter((n) => n.startsWith('@kaihacksai/')), []);
});
test('TC45 verifies REQ6: no source file imports a KAAL package', () => {
  assert.ok(sources.length > 0);
  const offenders = sources.filter((f) => /(?:from|import\s*\(|require\s*\()\s*['"]@kaihacksai\//.test(readFileSync(join(root, '13-source', f), 'utf8')));
  assert.deepEqual(offenders, []);
});
