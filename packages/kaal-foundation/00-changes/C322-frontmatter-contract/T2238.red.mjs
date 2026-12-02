// Case foundation/T2238 tests: foundation/N1
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const LIB = join(repo, 'packages/kaal-foundation/lib/frontmatter.mjs');
const load = async () => {
  assert.ok(existsSync(LIB), 'lib/frontmatter.mjs is not delivered yet (held RED until the DO)');
  return import(LIB);
};
export const id = 'foundation/T2238';
export const tests = ['foundation/N1'];
export const title = 'the reader is pure: it imports nothing, takes text and never a path, and keeps no state';
export async function run() {
  await load();
  const src = readFileSync(LIB, 'utf8');
  assert.equal(/^\s*import\s|\brequire\(|import\(/m.test(src), false, 'lib/frontmatter.mjs imports something');
  const { frontmatter } = await load();
  assert.equal(frontmatter.length, 1, 'one parameter: the text');
  assert.throws(() => frontmatter(Buffer.from('---\nid: a\n---\n')), TypeError, 'not text is refused');
  const t = '---\nid: a\n---\n';
  assert.deepEqual(frontmatter(t), frontmatter(t));
}
