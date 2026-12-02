// Case foundation/T2237 tests: foundation/N2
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
export const id = 'foundation/T2237';
export const tests = ['foundation/N2'];
export const title = 'Foundation still declares no dependency of any kind, so an install pulls in no YAML library, and exports the reader';
export async function run() {
  const pkg = JSON.parse(readFileSync(join(repo, 'packages/kaal-foundation/package.json'), 'utf8'));
  for (const k of ['dependencies', 'peerDependencies', 'optionalDependencies', 'devDependencies']) assert.equal(pkg[k], undefined, k + ' declared');
  assert.ok(pkg.exports['./frontmatter'], 'no ./frontmatter export');
  assert.ok(pkg.files.includes('lib'), 'lib is shipped');
}
