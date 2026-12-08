/*---
id: TC15
guid: fc133498-b8e6-4ad6-9326-2d1d0abef923
verifies: [38bc821e-776f-4cbd-bdff-93cb47648bf4]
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

test('TC15 verifies C4-G2: no requirement, gap or block stores the Cases that verify it', () => {
  // The gap itself quotes the old state it removes, so it is not scanned.
  for (const path of targets().filter(path => !path.endsWith('G2-stored-reverse-links.md'))) {
    const source = text(path);
    assert.doesNotMatch(source, /\bverifiedBy\b|\*\*Verified by:?\*\*|\bRED case\b/i, `${path} names no Case`);
    assert.doesNotMatch(source, /\]\([^)]*\.test\.mjs\)/, `${path} links no executable Case`);
  }
  assert.doesNotMatch(text(join(root, '11-requirements/requirements.md')), /\|\s*Verifier\s*\|/, 'the index names no Case');
});
