// Case controls/T1990 tests: controls/F260
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/lib/red-list.mjs');
export const id = 'controls/T1990';
export const tests = ['controls/F260'];
export const title = 'readRedList says UNKNOWN with no ids, never an empty list or a pass, for another schema, a missing or non-list entries, a bad entry, a bad id or reference, a repeated id and a non-object';
async function load() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/lib/red-list.mjs is absent');
  const m = await import(pathToFileURL(FILE).href);
  assert.equal(typeof m.readRedList, 'function', 'red-list.mjs exports no readRedList');
  return m;
}
const S = 'kaal-controls/red-list@1';
export async function run() {
  const { readRedList } = await load();
  const ok = { id: 'a/T1', reference: 'x' };
  const bad = [
    { schema: 'other@1', entries: [] }, { entries: [] }, { schema: S }, { schema: S, entries: {} },
    { schema: S, entries: ['a/T1'] }, { schema: S, entries: [null] },
    { schema: S, entries: [{ id: '', reference: 'x' }] }, { schema: S, entries: [{ id: 'a', reference: '' }] },
    { schema: S, entries: [{ id: 1, reference: 'x' }] }, { schema: S, entries: [{ id: 'a' }] },
    { schema: S, entries: [ok, ok] },
    { schema: S, entries: [{ id: '   ', reference: 'x' }] }, { schema: S, entries: [{ id: 'a/T1', reference: ' \t\n' }] }, { schema: 'kaal-change/planned-red@1', entries: [ok] }, null, undefined, 'text', [],
  ];
  for (const doc of bad) {
    const r = readRedList(doc);
    assert.equal(r.verdict, 'UNKNOWN', `${JSON.stringify(doc)} was not UNKNOWN`);
    assert.deepEqual(r.ids, [], 'UNKNOWN carried ids');
    assert.ok(r.findings.length > 0, 'UNKNOWN named no cause');
  }
  const planned = readRedList({ schema: 'kaal-change/planned-red@1', entries: [ok] });
  assert.match(JSON.stringify(planned.findings), /kaal-change\/planned-red@1/, 'the finding does not name the schema it was given');
}
