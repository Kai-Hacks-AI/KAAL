// Case engineering/T1825 tests: engineering/F109. Enduring guard of the product: the controls package stays free of KAAL's names. RED until the DO.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const id = 'engineering/T1825';
export const tests = ['engineering/F109'];
export const title = 'the controls package names no KAAL path, real KAAL control or real KAAL flag outside its Change ledger and retros';
// The names KAAL owns. Made-up names (KAAL_X_Y, engineering/e/..., demo/CTL2) are fixtures and are not here.
export const KAAL_NAMES = [
  /engineering\/14-operations/, /engineering\/release-management/, /engineering\/lanes\//, /engineering\/controls\//, /packages\/kaal-engineering/,
  /\b(release|change|testing|hosting|guard|core|hotfix|engineering)\/CTL\d+/, /\bKAAL_(RELEASE|CHANGE)_[A-Z]/, /\bKAAL_(FLAGS|STATION|CONTROL_RECORD)\b/,
];
const SKIPPED = new Set(['node_modules', '.git', '00-changes', '02-learnings']);
const walk = (dir) => readdirSync(dir).flatMap((n) => (SKIPPED.has(n) ? [] : statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
/** The offences in a package directory: [{ file, name }]. */
export function offences(pkg) {
  return walk(pkg).filter((f) => /\.(md|mjs|js|json|ya?ml)$/.test(f)).flatMap((f) => {
    const text = readFileSync(f, 'utf8');
    return KAAL_NAMES.filter((re) => re.test(text)).map((re) => ({ file: f.slice(pkg.length + 1), name: String(re) }));
  });
}
export function run(pkg = fileURLToPath(new URL('../../../kaal-controls/', import.meta.url))) {
  const found = offences(pkg);
  assert.deepEqual(found, [], `the controls package names KAAL in ${new Set(found.map((o) => o.file)).size} files:\n${found.map((o) => `${o.file}: ${o.name}`).join('\n')}`);
}
