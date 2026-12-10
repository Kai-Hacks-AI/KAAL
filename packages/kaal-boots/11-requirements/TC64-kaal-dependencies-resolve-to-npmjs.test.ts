/*---
id: TC64
guid: ec2e0932-ce3a-489d-a514-e43a22fcd82f
verifies: [16daaf06-46aa-4b74-8125-46ba0045796f]
---*/
// Consumer-side evidence: what BOOTS actually resolves, read from its own manifest and lockfile. A supplier's publication report cannot show this.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const read = (name: string) => JSON.parse(readFileSync(fileURLToPath(new URL('../' + name, import.meta.url)), 'utf8'));

test('TC64 verifies REQ20: every KAAL dependency resolves to the declared version from npmjs, never a local tarball', () => {
  const manifest = read('package.json');
  const lock = read('package-lock.json');
  const kaal = Object.entries({ ...manifest.dependencies, ...manifest.devDependencies, ...manifest.optionalDependencies }).filter(([name]) => name.startsWith('@kaihacksai/kaal-'));
  assert.ok(kaal.length > 0, 'BOOTS declares at least SHARES');
  for (const [name, declared] of kaal) {
    const entry = lock.packages?.['node_modules/' + name];
    assert.ok(entry, name + ' is in the lockfile');
    assert.equal(entry.version, declared, name + ' resolves to the declared version');
    assert.match(entry.resolved, /^https:\/\/registry\.npmjs\.org\//, name + ' resolves from npmjs, not a local tarball');
    assert.match(entry.integrity, /^sha512-/, name + ' has its integrity');
  }
});
