// Case controls/T1912 tests: controls/F251
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const SK = join(pkg, 'skills');
export const id = 'controls/T1912';
export const tests = ['controls/F251'];
export const title = 'the package\'s own self-check is not published: judgeSelf lives under test/lib, not under skills, and no file under skills names the package\'s own layout';
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === 'node_modules' ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
export async function run() {
  assert.ok(!existsSync(join(SK, 'kaal-controls/scripts/lib/judge-self.mjs')), 'judge-self.mjs is still among the published scripts');
  const home = join(pkg, 'test/lib/judge-self.mjs');
  assert.ok(existsSync(home), 'test/lib/judge-self.mjs is absent');
  const m = await import(pathToFileURL(home).href);
  assert.equal(typeof m.judgeSelf, 'function', 'test/lib/judge-self.mjs exports no judgeSelf');
  assert.throws(() => m.judgeSelf({ files: [], revision: '' }), /judgeSelf/, 'judgeSelf took an empty revision');
  assert.doesNotMatch(readFileSync(home, 'utf8'), /from ['"]node:/, 'judgeSelf imports a platform module, so it is not pure');
  const published = walk(SK).filter((f) => /\.(md|mjs|json)$/.test(f));
  const named = published.filter((f) => /14-operations|skills\/kaal-controls\/scripts\/\$\{|\bjudgeSelf\b/.test(readFileSync(f, 'utf8'))).map((f) => relative(pkg, f));
  assert.deepEqual(named, [], `published files name the package's own layout or self-check: ${named.join(', ')}`);
}
