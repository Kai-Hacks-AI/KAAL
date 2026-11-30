// Case testing/T432 tests: testing/N39
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const pkg = process.env.KAAL_TESTING_PKG ? resolve(process.env.KAAL_TESTING_PKG) : join(repo, 'packages/kaal-testing');
const NAMES = /\b(controls?|guard|release|review|engineering|dispatcher|approver|inspector|apps?|flags?|gates?|ratchets?|merges?|merged|promotion|soak|stamp)\b/i;

export const id = 'testing/T432';
export const tests = ['testing/N39'];
export const title = 'testing/N39 the declaration and the README section on interfaces name no consumer of Testing and no meaning of a result';

export async function run() {
  assert.ok(existsSync(join(pkg, 'lib/interfaces.mjs')), 'lib/interfaces.mjs is absent');
  const code = readFileSync(join(pkg, 'lib/interfaces.mjs'), 'utf8');
  const readme = readFileSync(join(pkg, 'README.md'), 'utf8');
  const at = readme.search(/^## Interfaces$/m);
  assert.ok(at >= 0, 'the README has no section "Interfaces"');
  const section = readme.slice(at).split(/^## (?!Interfaces$)/m)[0];
  assert.ok(section.trim().split('\n').length > 3, 'the README section "Interfaces" is empty');
  for (const [where, text] of [['lib/interfaces.mjs', code], ['README section Interfaces', section]]) {
    const hit = text.match(NAMES);
    assert.equal(hit, null, `${where} names ${hit?.[0]}: a consumer or a meaning of a result`);
  }
}
