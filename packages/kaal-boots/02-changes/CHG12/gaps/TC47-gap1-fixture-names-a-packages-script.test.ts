/*---
id: TC47
guid: 3509652a-bfd2-40c0-8b07-a32814ad22b0
verifies: [88a16cec-44e1-4dab-a168-f9e4702855fb]
---*/
// Change Case of CHG12: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const requirements = fileURLToPath(new URL('../../../11-requirements/', import.meta.url));

test('TC47 verifies GAP1: no BOOTS Case or fixture names a script file of PACKAGES', () => {
  const sources = (readdirSync(requirements, { recursive: true }) as string[])
    .filter(name => /\.(?:ts|mts|js|mjs)$/.test(name) && !name.split(/[\\/]/).includes('node_modules'));
  assert.ok(sources.length > 0, 'the BOOTS Cases are found');
  const found = sources.filter(name => /kaal-packages\.[cm]?js/.test(readFileSync(join(requirements, name), 'utf8')));
  assert.deepEqual(found, []);
});
