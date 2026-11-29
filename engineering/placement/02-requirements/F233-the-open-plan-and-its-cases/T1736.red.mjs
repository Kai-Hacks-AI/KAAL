// Case engineering/T1736 tests: engineering/F233
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const FILE = join(repo, 'engineering/placement/lane/changes-of.mjs');
export const id = 'engineering/T1736';
export const tests = ['engineering/F233'];
export const title = 'changesOf lists each Change as open or closed with its folder and the REDs its own planned-red.json plans, refuses a file that is not the contract, and reads nothing';
const f = (path, text) => ({ path, text });
const planned = (entries) => JSON.stringify({ schema: 'kaal-change/planned-red@1', entries });
export async function run() {
  assert.ok(existsSync(FILE), 'engineering/placement/lane/changes-of.mjs is absent');
  assert.doesNotMatch(readFileSync(FILE, 'utf8'), /^import /m, 'the function imports something, so it is not pure');
  const { changesOf } = await import(pathToFileURL(FILE).href);
  const files = [
    f('00-changes/C900-a/C900.md', '---\nid: controls/C900\n---\n'),
    f('00-changes/C900-a/planned-red.json', planned([{ id: 'controls/T9', reference: 'T9.red.mjs' }])),
    f('00-changes/C901-b/C901.md', '---\nid: controls/C901\n---\n'),
    f('00-changes/C901-b/act.md', 'done\n'),
  ];
  const expected = [
    { id: 'controls/C900', open: true, folder: '00-changes/C900-a', entries: [{ id: 'controls/T9', reference: 'T9.red.mjs' }] },
    { id: 'controls/C901', open: false, folder: '00-changes/C901-b', entries: [] },
  ];
  assert.deepEqual(changesOf(files), expected);
  assert.deepEqual(changesOf(files.map((x) => ({ ...x, path: x.path.replace(/^00-changes\//, '01-changes/') }))), expected.map((c) => ({ ...c, folder: c.folder.replace('00-', '01-') })), 'the Changes folder after the layout migration (01-changes) reads the same as 00-changes');
  assert.deepEqual(changesOf([]), [], 'no Change files, no Changes');
  const bad = (text) => changesOf([files[0], f('00-changes/C900-a/planned-red.json', text)]);
  assert.throws(() => bad('{'), /planned-red\.json/, 'a list that is not JSON is refused, never read as empty');
  assert.throws(() => bad(JSON.stringify({ schema: 'kaal-testing/expected-failures@1', entries: [] })), /planned-red\.json/, 'a list of another schema is refused');
  assert.throws(() => bad(planned([{ id: 'x' }])), /planned-red\.json/, 'an entry without a reference is refused');
  assert.throws(() => bad(planned([{ id: 'x', reference: 'a' }, { id: 'x', reference: 'b' }])), /planned-red\.json/, 'an id twice is refused');
}
