// Case controls/T2285 tests: controls/F260
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/lib/red-list.mjs');
const S = 'kaal-controls/red-list@1';
export const id = 'controls/T2285';
export const tests = ['controls/F260'];
export const title = "readRedList returns the validated entries with their references in order, exactly as given, and none for an empty list";
async function load() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/lib/red-list.mjs is absent');
  const m = await import(pathToFileURL(FILE).href);
  assert.equal(typeof m.readRedList, 'function', 'red-list.mjs exports no readRedList');
  return m;
}
export async function run() {
  const { readRedList } = await load();
  const entries = [{ id: 'a/T1', reference: 'controls/C1' }, { id: 'b/T2', reference: '  kept as given, with spaces  ' }];
  let r = readRedList({ schema: S, entries: [{ reference: entries[0].reference, id: 'a/T1', extra: 'dropped' }, entries[1]] });
  assert.equal(r.verdict, 'PASS');
  assert.deepEqual(r.entries, entries, 'the entries are not the validated {id, reference} in order');
  assert.deepEqual(r.ids, ['a/T1', 'b/T2'], 'ids changed');
  assert.deepEqual(Object.keys(r.entries[0]).sort(), ['id', 'reference'], 'an entry carries more than id and reference');
  assert.equal(r.entries[1].reference, '  kept as given, with spaces  ', 'the reference was trimmed or interpreted');
  r = readRedList(JSON.stringify({ schema: S, entries }));
  assert.deepEqual(r.entries, entries, 'the JSON text of a list gives other entries');
  r = readRedList({ schema: S, entries: [] });
  assert.deepEqual([r.verdict, r.ids, r.entries], ['PASS', [], []], 'an empty list is not verified empty with no entries');
}
