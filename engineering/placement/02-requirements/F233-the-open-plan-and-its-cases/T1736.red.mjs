// Case engineering/T1736 tests: engineering/F233
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const FILE = join(repo, 'engineering/placement/lane/changes-of.mjs');
export const id = 'engineering/T1736';
export const tests = ['engineering/F233'];
export const title = 'changesOf lists each Change as open or closed with the Cases that belong to it through its Intents and Requirements and the REDs its own folder expects, and reads nothing';
const f = (path, text) => ({ path, text });
export async function run() {
  assert.ok(existsSync(FILE), 'engineering/placement/lane/changes-of.mjs is absent');
  assert.doesNotMatch(readFileSync(FILE, 'utf8'), /from ['"]/, 'the function imports something, so it is not pure');
  const { changesOf } = await import(pathToFileURL(FILE).href);
  const files = [
    f('00-changes/C900-a/C900.md', '---\nid: controls/C900\nimplements: [controls/I9]\n---\n'),
    f('00-changes/C901-b/C901.md', '---\nid: controls/C901\nimplements: [controls/I8]\n---\n'),
    f('00-changes/C901-b/act.md', 'done\n'),
    f('00-changes/C900-a/planned-red.json', JSON.stringify({ schema: 'kaal-change/planned-red@1', expected: [{ id: 't.test.mjs > Cases > 02-requirements/F9-x/T9.test.mjs', reference: 'controls/C900' }] })),
    f('02-requirements/F9-x/F9.md', '---\nid: controls/F9\nserves: [controls/I9]\n---\n'),
    f('02-requirements/F9-x/T9.test.mjs', "export const tests = ['controls/F9'];\n"),
    f('02-requirements/F8-y/F8.md', '---\nid: controls/F8\nserves: [controls/I8]\n---\n'),
    f('02-requirements/F8-y/T8.test.mjs', "export const tests = ['controls/F8', 'controls/F9'];\n"),
  ];
  assert.deepEqual(changesOf(files), [
    { id: 'controls/C900', open: true, expected: ['t.test.mjs > Cases > 02-requirements/F9-x/T9.test.mjs'], cases: ['02-requirements/F8-y/T8.test.mjs', '02-requirements/F9-x/T9.test.mjs'] },
    { id: 'controls/C901', open: false, expected: [], cases: ['02-requirements/F8-y/T8.test.mjs'] },
  ]);
  assert.deepEqual(changesOf([]), [], 'no Change files, no Changes');
  const moved = changesOf(files.map((x) => ({ ...x, path: x.path.replace(/^00-changes\//, '01-changes/') })));
  assert.deepEqual(moved, changesOf(files), 'the Changes folder after the layout migration (01-changes) reads the same as 00-changes');
  assert.throws(() => changesOf([files[0], f('00-changes/C900-a/planned-red.json', '{')]), /planned-red\.json/, 'a register that is not JSON is refused, never read as empty');
  assert.throws(() => changesOf([files[0], f('00-changes/C900-a/planned-red.json', JSON.stringify({ schema: 'kaal-testing/expected-failures@1', expected: [] }))]), /planned-red\.json/, 'a register of another schema is refused');
  assert.throws(() => changesOf([files[0], f('00-changes/C900-a/planned-red.json', JSON.stringify({ schema: 'kaal-change/planned-red@1', expected: [{ id: 'x', reference: 'controls/C901' }] }))]), /planned-red\.json/, 'an entry that names another Change than the one whose folder holds it is refused');
  assert.deepEqual(changesOf([files[0]]).map((c) => c.expected), [[]], 'a Change with no register expects nothing');
}
