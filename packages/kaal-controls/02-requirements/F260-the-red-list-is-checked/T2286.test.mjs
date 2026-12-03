// Case controls/T2286 tests: controls/F260
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'skills/kaal-controls/scripts/lib/red-list.mjs');
const S = 'kaal-controls/red-list@1';
export const id = 'controls/T2286';
export const tests = ['controls/F260'];
export const title = "an UNKNOWN answer has no entries as it has no ids, whatever the cause, so a reference never comes from a list that did not check";
async function load() {
  assert.ok(existsSync(FILE), 'skills/kaal-controls/scripts/lib/red-list.mjs is absent');
  const m = await import(pathToFileURL(FILE).href);
  assert.equal(typeof m.readRedList, 'function', 'red-list.mjs exports no readRedList');
  return m;
}
export async function run() {
  const { readRedList } = await load();
  const good = { id: 'a/T1', reference: 'x' };
  const bad = [
    ['not json', '{ nope'], ['not an object', []], ['other schema', { schema: 'kaal-change/planned-red@1', entries: [good] }], ['no schema', { entries: [good] }],
    ['entries missing', { schema: S }], ['entries not a list', { schema: S, entries: {} }], ['entry not an object', { schema: S, entries: [good, 'a'] }],
    ['no id', { schema: S, entries: [good, { reference: 'x' }] }], ['blank id', { schema: S, entries: [{ id: '  ', reference: 'x' }] }],
    ['no reference', { schema: S, entries: [good, { id: 'b/T2' }] }], ['blank reference', { schema: S, entries: [{ id: 'b/T2', reference: ' ' }] }],
    ['repeated id', { schema: S, entries: [good, { id: 'a/T1', reference: 'y' }] }], ['null', null], ['undefined', undefined], ['number', 7],
  ];
  for (const [what, input] of bad) {
    const r = readRedList(input);
    assert.equal(r.verdict, 'UNKNOWN', `${what}: not UNKNOWN`);
    assert.deepEqual(r.ids, [], `${what}: carried ids`);
    assert.deepEqual(r.entries, [], `${what}: carried entries`);
    assert.ok(Array.isArray(r.findings) && r.findings.length > 0, `${what}: no cause named`);
  }
}
