/*---
id: TC436
guid: 52c039e3-6462-4e09-89ad-d8376613c2a5
verifies: [90ab2b9b-2318-4d80-9351-f2cc01079b2c]
---*/
// Target Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manifest } from './support.ts';

test('REQ7: only SHARES and HOSTS are depended on', () => {
  const m = manifest();
  assert.ok(m.name, 'the package manifest exists');
  const deps = Object.keys({ ...m.dependencies, ...m.peerDependencies, ...m.optionalDependencies }).filter((d) => d.startsWith('@kaihacksai/'));
  for (const d of deps) assert.ok(['@kaihacksai/kaal-shares', '@kaihacksai/kaal-hosts'].includes(d), d);
});
