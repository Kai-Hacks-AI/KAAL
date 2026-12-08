/*---
id: TC14
guid: c7e24aeb-2e41-4e77-b7e4-971c973d7bd3
verifies: [0bc9195c-c6b3-4cdd-8f67-786c7feefa57]
---*/
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const root = fileURLToPath(new URL('../../../', import.meta.url));

function walk(directory, found = []) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) walk(path, found);
    else found.push(path);
  }
  return found;
}

const text = path => readFileSync(path, 'utf8');
const frontmatter = source => /^(?:\/\*)?---\n([\s\S]*?)\n---/.exec(source)?.[1] ?? '';
const targets = () => walk(root).filter(path => {
  const name = path.slice(root.length);
  return /^11-requirements\/(req\d+|nfr\d+)\.md$/.test(name)
    || /^0[23]-changes\/C\d+\/(gaps|blocks)\/[^/]+\.md$/.test(name) && !name.endsWith('.case.md');
});

test('TC14 verifies C4-G1: every requirement, gap and block carries an id and a guid', () => {
  const list = targets();
  assert.ok(list.length > 10, 'targets were found');
  for (const path of list) {
    const header = frontmatter(text(path));
    assert.match(header, /^id: \S+$/m, `${path} has an id`);
    assert.match(header, /^guid: [0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/m, `${path} has a guid`);
  }
  for (const name of ['req4.md', 'req5.md']) assert.ok(list.some(path => path.endsWith(`11-requirements/${name}`)), `${name} is a file`);
});
