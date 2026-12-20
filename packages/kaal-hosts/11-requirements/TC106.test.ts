/*---
id: TC106
guid: 5332131f-e129-47de-a722-ffc0ca83d5f9
verifies: [36bc0733-c9cd-4666-8c75-a70ea86e5377]
hosts:
  abstraction: os
target: [real]
---*/
// REQ10 items 12 to 15, through the public library only. OS agnostic: the same inputs and the same expected answers on every host; where the
// host cannot make a symbolic link, that one step is not made (decided by what the host allowed, never by its name).
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { test } from 'node:test';
import { absolutePath, appendLineOnce, joinPath, listEntries, parentPath, readBytes, relativePath, writeText } from '@kaihacksai/kaal-hosts';

const code = (f: () => unknown) => { try { f(); } catch (e) { return (e as { code?: string }).code; } return undefined; };
function inTemp(body: (root: string) => void): void {
  const root = mkdtempSync(join(tmpdir(), 'tc106-'));
  try { body(root); } finally { rmSync(root, { recursive: true, force: true }); }
}

test('TC106 verifies REQ10: readBytes gives the exact bytes, null when absent, and refuses a folder', () => inTemp((root) => {
  writeFileSync(join(root, 'b.bin'), Buffer.from([0, 1, 13, 10, 255]));
  assert.deepEqual([...(readBytes(join(root, 'b.bin')) ?? [])], [0, 1, 13, 10, 255]);
  assert.equal(readBytes(join(root, 'absent')), null);
  assert.equal(code(() => readBytes(root)), 'NOT_A_FILE');
}));

test('TC106 verifies REQ10: listEntries lists one level with kinds, sorted by code unit, links not followed', () => inTemp((root) => {
  mkdirSync(join(root, 'b', 'deep'), { recursive: true });
  writeFileSync(join(root, 'b', 'deep', 'x'), 'x');
  writeFileSync(join(root, 'a.txt'), 'a');
  writeFileSync(join(root, 'Z.txt'), 'Z'); // code-unit order puts Z before a; no two names differ only by case, some hosts fold them
  const expected: { name: string; kind: string }[] = [{ name: 'Z.txt', kind: 'file' }, { name: 'a.txt', kind: 'file' }, { name: 'b', kind: 'directory' }];
  let linked = false;
  try { symlinkSync(join(root, 'b'), join(root, 'c'), 'dir'); linked = true; } catch { /* the host refused a link: that step is not made */ }
  if (linked) expected.push({ name: 'c', kind: 'symlink' });
  assert.deepEqual(listEntries(root), expected);
  assert.equal(code(() => listEntries(join(root, 'a.txt'))), 'NOT_A_DIRECTORY');
  assert.equal(code(() => listEntries(join(root, 'absent'))), 'NOT_A_DIRECTORY');
}));

test('TC106 verifies REQ10: joinPath, parentPath and absolutePath read / and \\ alike and give a path this host can use', () => inTemp((root) => {
  mkdirSync(join(root, 'a', 'b'), { recursive: true });
  writeFileSync(join(root, 'a', 'b', 'f.txt'), 'f');
  for (const rel of ['a/b/f.txt', 'a\\b\\f.txt', './a//b/./f.txt', 'a/x/../b/f.txt']) {
    const joined = joinPath(root, rel);
    assert.equal(readFileSync(joined, 'utf8'), 'f', rel);
    assert.equal(relativePath(root, joined), 'a/b/f.txt', rel);
  }
  assert.equal(readFileSync(joinPath(root, 'a', 'b', 'f.txt'), 'utf8'), 'f');
  assert.equal(relativePath(root, parentPath(joinPath(root, 'a/b/f.txt'))), 'a/b');
  assert.equal(relativePath(root, parentPath(joinPath(root, 'a/b/'))), 'a');
  let up = root;
  for (let i = 0; i < 64 && parentPath(up) !== up; i++) up = parentPath(up);
  assert.equal(parentPath(up), up, 'the parent of a root is the root');
  assert.ok(isAbsolute(absolutePath('some/relative')));
  assert.equal(relativePath(process.cwd(), absolutePath('some\\relative')), 'some/relative');
  assert.equal(absolutePath(root), root);
}));

test('TC106 verifies REQ10: writeText writes UTF-8, replaces, leaves nothing beside, and needs the folder', () => inTemp((root) => {
  const file = join(root, 'f.txt');
  writeText(file, 'one ü\n');
  writeText(file, 'two ü\r\n');
  assert.equal(readFileSync(file, 'utf8'), 'two ü\r\n');
  assert.deepEqual(listEntries(root).map((e) => e.name), ['f.txt']);
  assert.equal(code(() => writeText(join(root, 'missing', 'f.txt'), 'x')), 'NOT_A_DIRECTORY');
}));

// CPO review of #5275: a staging entry that already exists beside the target is never written over or removed. The name below is the one the
// first DO staged to; any entry there belongs to someone else.
test('TC106 verifies REQ10: replacing a file never touches an entry that already exists beside it (writeText and appendLineOnce)', () => inTemp((root) => {
  const file = join(root, 'f.txt');
  const foreign = `${file}.${process.pid}.stage`;
  writeFileSync(foreign, 'unrelated');
  writeText(file, 'one\n');
  assert.equal(readFileSync(file, 'utf8'), 'one\n');
  assert.equal(readFileSync(foreign, 'utf8'), 'unrelated', 'writeText left the existing entry as it was');
  assert.equal(appendLineOnce(file, 'two'), true);
  assert.equal(readFileSync(file, 'utf8'), 'one\ntwo\n');
  assert.equal(readFileSync(foreign, 'utf8'), 'unrelated', 'appendLineOnce left the existing entry as it was');
  assert.deepEqual(listEntries(root).map((e) => e.name), ['f.txt', `f.txt.${process.pid}.stage`], 'nothing else is left beside the file');
}));
