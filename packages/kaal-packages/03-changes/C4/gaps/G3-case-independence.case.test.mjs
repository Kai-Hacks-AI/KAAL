/*---
id: TC16
guid: 2a0a515e-847b-41c0-b26d-12dd69d5db0d
verifies: [ecbe41e3-535a-460b-b6b7-02e80de05c65]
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

test('TC16 verifies C4-G3: no Case executes another Case or reads its output', () => {
  const cases = walk(root).filter(path => path.endsWith('.test.mjs') && path !== fileURLToPath(import.meta.url) && /^verifies:/m.test(frontmatter(text(path))));
  assert.ok(cases.length > 5, 'Cases were found');
  for (const path of cases) {
    const source = text(path);
    assert.doesNotMatch(source, /(?:from|import\(|spawn\w*\(|exec\w*\()[^\n]*\.test\.mjs/, `${path} runs or imports no other Case`);
    assert.doesNotMatch(source, /--test\b/, `${path} starts no test runner`);
  }
  for (const path of walk(root).filter(path => /\/11-requirements\/(TC|T)\d+-.*\.md$/.test(path))) {
    assert.doesNotMatch(text(path), /from the output of/i, `${path} reads no other Case's output`);
  }
});
