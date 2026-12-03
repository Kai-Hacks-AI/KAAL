// Case controls/T2287 tests: controls/F260
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/lib/red-list.mjs');
const S = 'kaal-controls/red-list@1';
export const id = 'controls/T2287';
export const tests = ['controls/F260'];
export const title = "the entries are new objects and the reader stays pure: a frozen input is accepted, changing an answer changes neither the input nor the next answer, and red-list.md names entries and says a consumer reads its references from the answer";
async function load() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/lib/red-list.mjs is absent');
  const m = await import(pathToFileURL(FILE).href);
  assert.equal(typeof m.readRedList, 'function', 'red-list.mjs exports no readRedList');
  return m;
}
export async function run() {
  const { readRedList } = await load();
  const deep = (x) => { if (x && typeof x === 'object') { Object.values(x).forEach(deep); Object.freeze(x); } return x; };
  const input = deep({ schema: S, entries: [{ id: 'a/T1', reference: 'x' }] });
  const r1 = readRedList(input);
  assert.equal(r1.verdict, 'PASS', 'a frozen input is not accepted');
  assert.ok(Array.isArray(r1.entries), 'the answer has no entries');
  assert.notEqual(r1.entries[0], input.entries[0], 'an entry is the input object, not a new one');
  r1.entries[0].reference = 'changed'; r1.entries.push({ id: 'z', reference: 'z' });
  assert.deepEqual(input.entries, [{ id: 'a/T1', reference: 'x' }], 'changing the answer changed the input');
  assert.deepEqual(readRedList(input).entries, [{ id: 'a/T1', reference: 'x' }], 'changing an answer changed the next one');
  assert.deepEqual(readRedList({ entries: [{ reference: 'x', id: 'a/T1' }], schema: S }), readRedList(input), 'key order changed the answer');
  const text = readFileSync(join(pkg, 'skills/kaal-controls/references/red-list.md'), 'utf8');
  assert.match(text, /`entries`/, 'red-list.md does not name entries');
  assert.match(text, /reads (its|the) references? from (this|the) answer/i, 'red-list.md does not say that a consumer reads the reference from the answer');
  assert.match(text, /never reads, trims or interprets a reference/i, 'red-list.md does not say that the reader never interprets a reference');
}
