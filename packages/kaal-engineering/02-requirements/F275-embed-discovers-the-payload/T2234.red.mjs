// Case engineering/T2234 tests: engineering/F275
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
export const id = 'engineering/T2234';
export const tests = ['engineering/F275'];
export const title = 'the embed acceptance of the packed Core names no Definition file, node type, kind word, foundation member or catalog field of the payload, so a rename inside it keeps Acceptance GREEN';
export function run() {
  const text = readFileSync(`${repo}/engineering/acceptance/embed.test.mjs`, 'utf8');
  assert.ok(/payload-discovery/.test(text), 'the embed acceptance does not use the discovery');
  for (const [what, re] of [
    ['a Definition file', /KAAL-(Extension|Exchange)\.md/],
    ['a node type', /KAAL (Extension|Exchange)\b/],
    ['the foundation member', /\bf\.(extension|exchange)\b/],
    ['a kind word registered by name', /register["',\s]+(extension|exchange)\b/],
    ['the catalog field', /\b(extensions|exchanges)\b\s*[:\]]/],
  ]) assert.ok(!re.test(text), `embed.test.mjs names ${what}: ${re}`);
}
