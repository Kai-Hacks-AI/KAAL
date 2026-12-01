// Case controls/T1889 tests: controls/F248
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T1889';
export const tests = ['controls/F248'];
export const title = 'the controls package declares no KAAL package as a development, peer or optional dependency, names only Foundation or Hosting at runtime, and no module of its scripts, library or tests imports another KAAL package';
const KAAL = /^(@kaihacksai\/)?kaal-[a-z-]+(\/|$)/;
const ALLOWED = /^(@kaihacksai\/)?kaal-(foundation|hosting)(\/|$)/;
const modules = (dir, out = []) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!['node_modules', '00-changes', '01-intent', '02-requirements'].includes(e.name)) modules(p, out); }
    else if (/\.mjs$/.test(e.name)) out.push(p);
  }
  return out;
};
export async function run() {
  const json = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
  for (const field of ['devDependencies', 'peerDependencies', 'optionalDependencies']) {
    const kaal = Object.keys(json[field] ?? {}).filter((n) => KAAL.test(n));
    assert.deepEqual(kaal, [], `${field} names a KAAL package: ${kaal.join(', ')}`);
  }
  const runtime = Object.keys(json.dependencies ?? {}).filter((n) => KAAL.test(n) && !ALLOWED.test(n));
  assert.deepEqual(runtime, [], `dependencies name a KAAL package other than Foundation or Hosting: ${runtime.join(', ')}`);
  const found = [];
  for (const file of modules(pkg)) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g)) if (KAAL.test(m[1]) && !ALLOWED.test(m[1])) found.push(`${relative(pkg, file).split(sep).join('/')} imports ${m[1]}`);
  }
  assert.deepEqual(found, [], `a module imports another KAAL package: ${found.join('; ')}`);
}
