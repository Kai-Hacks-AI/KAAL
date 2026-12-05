/*---
id: TC8
guid: 185c0212-d7db-47c1-b076-8cd1de9af1f7
verifies: [d77c5731-7e5e-4aec-bed9-122c5bfdb245]
---*/
// Pass criterion: package.json declares no @kaihacksai dependency other than HOSTS and SHARES.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';


import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pkg } from './support.ts';

test('independent of the functional capabilities', () => {
  const file = join(pkg, 'package.json');
  assert.ok(existsSync(file), 'the package has a manifest');
  const manifest = JSON.parse(readFileSync(file, 'utf8'));
  const deps = Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies, ...manifest.optionalDependencies });
  const kaal = deps.filter((d) => d.startsWith('@kaihacksai/'));
  assert.deepEqual(kaal.filter((d) => !['@kaihacksai/kaal-hosts', '@kaihacksai/kaal-shares'].includes(d)), []);
});
