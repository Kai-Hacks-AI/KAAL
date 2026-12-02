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
export const title = 'frontmatter imports only yaml and takes text; sha256 still imports nothing';
export async function run() {
  const sha = readFileSync(join(repo, 'packages/kaal-foundation/lib/sha256.mjs'), 'utf8');
  assert.equal(/^\s*import\s|\brequire\(|import\(/m.test(sha), false, 'lib/sha256.mjs imports something');
  await load();
  const src = readFileSync(LIB, 'utf8');
  const specs = [...src.matchAll(/^\s*import\s[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  assert.deepEqual(specs, ['yaml'], 'lib/frontmatter.mjs imports only yaml');
  assert.equal(/\brequire\(|import\(/.test(src), false, 'no dynamic import');
  const { frontmatter } = await load();
  assert.equal(frontmatter.length, 1, 'one parameter: the text');
  assert.throws(() => frontmatter(Buffer.from('---\nid: a\n---\n')), TypeError, 'not text is refused');
  const x = '---\nid: a\n---\n';
  assert.deepEqual(frontmatter(x), frontmatter(x));
}
