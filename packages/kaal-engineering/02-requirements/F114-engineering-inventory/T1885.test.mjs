// Case engineering/T1885 tests: engineering/F114
import assert from 'node:assert/strict';
import { FILES, entry, repo, runCensus } from './fixture.mjs';
export const id = 'engineering/T1885';
export const tests = ['engineering/F114'];
export const title = 'the census lists, per top-level entry of engineering/, its files, the files byte-equal to a package file, and the kinds that consume it, and says its basis is a preliminary folder reference';
export async function run() {
  const r = runCensus([repo(FILES)]);
  assert.equal(r.code, 0, `the census does not end 0: ${r.out}`);
  assert.deepEqual(r.json.folders.map((f) => f.folder), ['a', 'b', 'core', 'root-files'], 'the entries are not the top-level folders and the loose files, sorted');
  assert.match(r.json.basis, /preliminary/, 'the basis does not say the reference is preliminary');
  assert.match(r.json.basis, /folder/, 'the basis does not say it is a folder reference');
  const a = entry(r.json, 'a');
  assert.equal(a.files, 2);
  assert.equal(a.byteEqual.count, 0);
  assert.deepEqual(a.consumedBy, ['package.json', 'workflow'], 'a is not run by the workflow and the package.json script');
  assert.deepEqual(entry(r.json, 'b').consumedBy, ['engineering/a'], 'b is not read by a');
  const core = entry(r.json, 'core');
  assert.equal(core.files, 2);
  assert.equal(core.byteEqual.count, 1, 'the one file shared with a package is not counted');
  assert.deepEqual(core.byteEqual.of, ['packages/kaal-x'], 'the package it shares a file with is not named');
  assert.deepEqual(core.consumedBy, []);
  assert.equal(entry(r.json, 'root-files').files, 1, 'the loose file is not counted');
}
