// Case controls/T1991 tests: controls/F260
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/lib/red-list.mjs');
export const id = 'controls/T1991';
export const tests = ['controls/F260'];
export const title = 'readRedList is pure and deterministic, runs on a frozen argument, depends on no key order, exports the schema name, and red-list.md names it and its library path';
async function load() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/lib/red-list.mjs is absent');
  const m = await import(pathToFileURL(FILE).href);
  assert.equal(typeof m.readRedList, 'function', 'red-list.mjs exports no readRedList');
  return m;
}
const S = 'kaal-controls/red-list@1';
export async function run() {
  const m = await load();
  assert.equal(m.RED_LIST_SCHEMA, S, 'the schema name is not exported');
  const doc = { schema: S, entries: [{ id: 'a/T1', reference: 'x' }] };
  const frozen = JSON.parse(JSON.stringify(doc));
  Object.freeze(frozen); Object.freeze(frozen.entries); Object.freeze(frozen.entries[0]);
  const before = JSON.stringify(doc);
  const r = m.readRedList(frozen);
  assert.equal(r.verdict, 'PASS');
  assert.deepEqual(m.readRedList({ entries: [{ reference: 'x', id: 'a/T1' }], schema: S }), r, 'key order changed the answer');
  assert.equal(JSON.stringify(doc), before);
  const guide = readFileSync(join(pkg, 'skills/kaal-controls/references/red-list.md'), 'utf8');
  assert.ok(guide.includes('readRedList') && guide.includes('scripts/lib/red-list.mjs'), 'red-list.md does not name the function and its library path');
}
