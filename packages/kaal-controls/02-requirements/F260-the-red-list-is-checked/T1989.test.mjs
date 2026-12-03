// Case controls/T1989 tests: controls/F260
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/lib/red-list.mjs');
export const id = 'controls/T1989';
export const tests = ['controls/F260'];
export const title = 'readRedList passes a well formed list with its ids in order, and an empty list as verified empty';
async function load() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/lib/red-list.mjs is absent');
  const m = await import(pathToFileURL(FILE).href);
  assert.equal(typeof m.readRedList, 'function', 'red-list.mjs exports no readRedList');
  return m;
}
const S = 'kaal-controls/red-list@1';
export async function run() {
  const { readRedList } = await load();
  let r = readRedList({ schema: S, entries: [{ id: 'a/T1', reference: 'x' }, { id: 'b/T2', reference: 'y' }] });
  assert.deepEqual([r.verdict, r.ids, r.findings], ['PASS', ['a/T1', 'b/T2'], []]);
  r = readRedList(JSON.stringify({ schema: S, entries: [{ id: 'a/T1', reference: 'x' }] }));
  assert.deepEqual([r.verdict, r.ids], ['PASS', ['a/T1']], 'the JSON text of a well formed list did not pass');
  r = readRedList({ schema: S, entries: [] });
  assert.deepEqual([r.verdict, r.ids], ['PASS', []], 'an empty list is a verified empty list');
}
