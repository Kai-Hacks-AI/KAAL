/*---
id: TC17
guid: 9b05e0ef-13da-4ec7-9aef-78658b413779
verifies: [17f3ffdf-b286-48d6-a2dd-ca654e66317c]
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

test('TC17 verifies C4-G4: every test file is a Case or states that it is not', () => {
  const files = walk(join(root, 'test')).filter(path => path.endsWith('.test.mjs'));
  assert.ok(files.length >= 1, 'test files were found');
  for (const path of files) {
    const source = text(path);
    assert.ok(/^verifies:/m.test(frontmatter(source)) || /^\/\/ Not a Case/m.test(source), `${path} is a Case or says it is not`);
  }
});
