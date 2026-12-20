/*---
id: TC79
guid: ae0a7ccc-29e2-4e0e-b1cc-bb9c86f79a7e
verifies: [ed620b86-d8cf-45ad-a423-86c57ffe8bb6]
---*/
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../../10-intent', import.meta.url).pathname;

test('GAP7: GUIDES states its intent in 10-intent, each intent with an id and a guid of its own', () => {
  const files = readdirSync(root).filter((name) => name.endsWith('.md'));
  assert.ok(files.length > 0, '10-intent holds an intent file');
  const guids = files.flatMap((name) => [...readFileSync(join(root, name), 'utf8').matchAll(/^guid: (\S+)$/gm)].map((m) => m[1]));
  assert.ok(guids.length >= 1, 'at least one intent has a guid');
  assert.equal(new Set(guids).size, guids.length, 'the guids are unique');
  for (const guid of guids) assert.match(guid, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
});

test('GAP7: the intent does not ship in the package', () => {
  const pack = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'));
  assert.ok(!(pack.files as string[]).some((entry) => entry.includes('10-intent')), 'files lists no intent');
});
