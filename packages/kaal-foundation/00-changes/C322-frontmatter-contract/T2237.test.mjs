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
export const title = 'Foundation declares exactly one dependency, yaml at the exact pin 2.9.1, no KAAL package, and exports the reader';
export async function run() {
  const pkg = JSON.parse(readFileSync(join(repo, 'packages/kaal-foundation/package.json'), 'utf8'));
  assert.deepEqual(pkg.dependencies, { yaml: '2.9.1' });
  for (const k of ['peerDependencies', 'optionalDependencies']) assert.equal(pkg[k], undefined, k + ' declared');
  assert.equal(Object.keys(pkg.dependencies ?? {}).some((n) => /kaal/.test(n) && n !== '@kaihacksai/kaal-hosting'), false, 'a KAAL package other than Hosting');
  assert.ok(pkg.exports['./frontmatter'], 'no ./frontmatter export');
}
