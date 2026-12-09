/*---
id: TC21
guid: be3a6182-c596-4e7a-bce9-a855a8b19f2f
verifies: [4779bb20-8720-4583-8ae0-135fc6f4f1dc]
---*/
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

function mjs(dir: string, found: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'vendor') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) mjs(path, found);
    else if (name.endsWith('.mjs')) found.push(path);
  }
  return found;
}

test('GAP2: Cases and fixtures are TypeScript', () => {
  assert.deepEqual(mjs(join(pkg, '11-requirements')).concat(mjs(join(pkg, '02-changes'))), [], 'JavaScript Cases or fixtures remain');
});
