// Case controls/T1948 tests: controls/F256
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/red-ratchet.mjs');
export const id = 'controls/T1948';
export const tests = ['controls/F256'];
export const title = 'red-ratchet.mjs imports only the ratchet, reads no file, clock, environment or network, and holds no word of a reason a red is accepted: planned, known, regression, PLAN, kind, schema or holder, and reads no reference field';
export async function run() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/red-ratchet.mjs is absent');
  const text = readFileSync(FILE, 'utf8');
  const imports = [...text.matchAll(/^\s*import\b[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  assert.deepEqual(imports, ['./ratchet.mjs'], `it imports ${JSON.stringify(imports)}, not only the ratchet`);
  assert.doesNotMatch(text, /\bnode:|\brequire\s*\(|\bimport\s*\(|\bprocess\b|\bDate\b|\bfetch\b|\bMath\.random\b|\bperformance\b/, 'it reads a file, a clock, the environment or the network');
  assert.doesNotMatch(text, /\b(planned|known|regression|PLAN|kind|kinds|schema|holder)\b|\.reference\b|\breference\s*:/i, 'it holds a word of a reason a red is accepted, or reads a reference field');
  assert.doesNotMatch(text, /\b[CITF]\d{2,}\b|\bCTL\d+\b|\.github\/|\bengineering\/|\bpackages\//, 'it names a record, a control or a path of this repository');
}
