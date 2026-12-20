/*---
id: TC104
guid: 3261ddb6-5cd0-45f0-a53f-e41873687d31
verifies: [3834f172-5d74-419f-8176-c5afb55547f8]
---*/
// Change Test Case of CHG30: tests the delta only. It runs and reads no other Test Case. RED until the functions exist.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { test } from 'node:test';
import * as hosts from '../../../13-source/index.ts';

const h = hosts as any;
const coded = (code: string) => (e: any) => e.name === 'HostsError' && e.code === code;

test('TC104 verifies GAP2: readBytes gives the exact bytes, null when absent', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc104-'));
  try {
    writeFileSync(join(root, 'b.bin'), Buffer.from([0, 1, 13, 10, 255]));
    assert.deepEqual([...h.readBytes(join(root, 'b.bin'))], [0, 1, 13, 10, 255]);
    assert.equal(h.readBytes(join(root, 'absent')), null);
    assert.throws(() => h.readBytes(root), coded('NOT_A_FILE'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('TC104 verifies GAP2: listEntries lists one level with kinds, sorted, links not followed', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc104-'));
  try {
    mkdirSync(join(root, 'b', 'deep'), { recursive: true });
    writeFileSync(join(root, 'b', 'deep', 'x'), 'x');
    writeFileSync(join(root, 'A.txt'), 'A');
    const expected = [{ name: 'A.txt', kind: 'file' }, { name: 'b', kind: 'directory' }];
    if (process.platform !== 'win32') { symlinkSync(join(root, 'b'), join(root, 'c')); expected.push({ name: 'c', kind: 'symlink' }); }
    assert.deepEqual(h.listEntries(root), expected);
    assert.throws(() => h.listEntries(join(root, 'A.txt')), coded('NOT_A_DIRECTORY'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('TC104 verifies GAP2: joinPath, parentPath and absolutePath read / and \\ alike and give a path the host can use', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc104-'));
  try {
    mkdirSync(join(root, 'a', 'b'), { recursive: true });
    writeFileSync(join(root, 'a', 'b', 'f.txt'), 'f');
    for (const rel of ['a/b/f.txt', 'a\\b\\f.txt', './a//b/./f.txt', 'a/x/../b/f.txt']) {
      const joined = h.joinPath(root, rel);
      assert.equal(readFileSync(joined, 'utf8'), 'f', rel);
      assert.equal(h.relativePath(root, joined), 'a/b/f.txt', rel);
    }
    assert.equal(readFileSync(h.joinPath(root, 'a', 'b', 'f.txt'), 'utf8'), 'f');
    assert.equal(h.relativePath(root, h.parentPath(h.joinPath(root, 'a/b/f.txt'))), 'a/b');
    let up = root;
    for (let i = 0; i < 64 && h.parentPath(up) !== up; i++) up = h.parentPath(up);
    assert.equal(h.parentPath(up), up, 'the parent of a root is the root');
    assert.ok(isAbsolute(h.absolutePath('some/relative')));
    assert.equal(h.relativePath(process.cwd(), h.absolutePath('some\\relative')), 'some/relative');
    assert.equal(h.absolutePath(root), root);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('TC104 verifies GAP2: writeText writes UTF-8, replaces, and needs the parent', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc104-'));
  try {
    const file = join(root, 'f.txt');
    h.writeText(file, 'one ü\n');
    h.writeText(file, 'two ü\n');
    assert.equal(readFileSync(file, 'utf8'), 'two ü\n');
    assert.throws(() => h.writeText(join(root, 'missing', 'f.txt'), 'x'), coded('NOT_A_DIRECTORY'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

// CPO review of #5275: a staging entry that already exists beside the target is never written over or removed.
test('TC104 verifies GAP2: writeText and appendLineOnce leave an existing entry beside the target untouched', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc104-'));
  try {
    const file = join(root, 'f.txt');
    const foreign = `${file}.${process.pid}.stage`;
    writeFileSync(foreign, 'unrelated');
    h.writeText(file, 'one\n');
    assert.equal(h.appendLineOnce(file, 'two'), true);
    assert.equal(readFileSync(file, 'utf8'), 'one\ntwo\n');
    assert.equal(readFileSync(foreign, 'utf8'), 'unrelated');
    assert.deepEqual(h.listEntries(root).map((e: any) => e.name), ['f.txt', `f.txt.${process.pid}.stage`]);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
