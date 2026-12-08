/*---
id: TC43
guid: 1fb42244-4eec-4cfd-8bf8-67fc6ed2dfc4
verifies: [520c6f47-8c06-44f0-9086-768095ff578c]
---*/
// Change Case of CHG11: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../../../13-source/', import.meta.url));
const host = /^(?:node:)?(?:fs|fs\/promises|path|path\/posix|path\/win32|os|child_process|url)$/;

test('TC43 verifies GAP1: the BOOTS source imports no module of the operating system', () => {
  const files = (readdirSync(source, { recursive: true }) as string[])
    .filter(name => /\.(?:ts|mts|js|mjs)$/.test(name) && !name.endsWith('.d.ts'));
  assert.ok(files.length > 0, 'the BOOTS source is found');
  const found: string[] = [];
  for (const name of files) {
    const text = readFileSync(join(source, name), 'utf8');
    for (const match of text.matchAll(/(?:from\s+|import\s*\(\s*|require\s*\(\s*|import\s+)['"]([^'"]+)['"]/g)) {
      if (host.test(match[1])) found.push(`${name}: ${match[1]}`);
    }
  }
  assert.deepEqual(found, []);
});
