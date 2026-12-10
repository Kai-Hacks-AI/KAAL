/*---
id: TC59
guid: 5764fad1-8d97-4d84-bbae-6947bc54c3f9
verifies: [e8355f7f-a311-4997-a097-57064c664012]
---*/
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);

test('TC59 verifies CHG25/GAP3: the Cases and fixtures are TypeScript and no .mjs file is left among them', () => {
  const folders = ['11-requirements/', '02-changes/', '03-changes/'].filter(path => existsSync(new URL(path, root)));
  const left = folders.flatMap(path => readdirSync(new URL(path, root), { recursive: true }).filter(name => name.endsWith('.mjs') && !name.includes('CHG25')).map(name => path + name));
  assert.deepEqual(left, []);
});
