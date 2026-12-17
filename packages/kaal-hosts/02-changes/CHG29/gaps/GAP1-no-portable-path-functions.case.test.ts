/*---
id: TC101
guid: 53ccbdc8-f6f0-421c-b2da-08f408874a17
verifies: [5256988d-6c75-4b3e-bf7e-942998f55c06]
---*/
// Change Test Case of CHG29: tests the delta only. It runs and reads no other Test Case. RED until the functions exist.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import * as hosts from '../../../13-source/index.ts';

const h = hosts as any;

test('TC101 verifies GAP1: relativePath and fileName give one answer for / and \\', () => {
  for (const form of ['runs/a/b/out.json', 'runs\\a\\b\\out.json', 'runs/a\\b//out.json', './runs/./a/b/out.json']) {
    assert.equal(h.relativePath('', form), 'runs/a/b/out.json', form);
    assert.equal(h.fileName(form), 'out.json', form);
  }
  assert.equal(h.relativePath('C:\\work\\repo', 'C:/work/repo/runs\\x.json'), 'runs/x.json');
  assert.equal(h.relativePath('c:/work', 'C:\\work\\y'), 'y');
  assert.equal(h.relativePath('/work/repo', '/work/repo'), '');
  assert.equal(h.fileName('/work/dir/'), 'dir');
  assert.equal(h.fileName('/'), '');
});

test('TC101 verifies GAP1: a path that is not below the root is null, never a guess', () => {
  assert.equal(h.relativePath('/work/repo', '/work/other/x'), null);
  assert.equal(h.relativePath('/work/repo', '/work/repo/../x'), null);
  assert.equal(h.relativePath('/work/repo', '/work/repo/../repo/x'), null, 'a path that left the root and came back in is not below it');
  assert.equal(h.relativePath('/work/repo', '/work/repo/a/../b'), 'b');
  assert.equal(h.relativePath('C:\\work', 'D:\\work\\x'), null);
});

test('TC101 verifies GAP1: listFiles lists regular files with / separators, sorted, and refuses what it cannot list portably', () => {
  const root = mkdtempSync(join(tmpdir(), 'tc101-'));
  try {
    mkdirSync(join(root, 'b', 'c'), { recursive: true });
    writeFileSync(join(root, 'b', 'c', 'z.txt'), 'z');
    writeFileSync(join(root, 'b', 'a.txt'), 'a');
    writeFileSync(join(root, 'A.txt'), 'A');
    assert.deepEqual(h.listFiles(root), ['A.txt', 'b/a.txt', 'b/c/z.txt']);
    if (process.platform !== 'win32') {
      writeFileSync(join(root, 'we\\ird'), 'x');
      assert.throws(() => h.listFiles(root), (e: any) => e.name === 'HostsError' && e.code === 'INVALID_PATH');
      rmSync(join(root, 'we\\ird'));
      symlinkSync(join(root, 'A.txt'), join(root, 'link'));
      assert.throws(() => h.listFiles(root), (e: any) => e.name === 'HostsError' && e.code === 'UNSUPPORTED_ENTRY');
    }
  } finally { rmSync(root, { recursive: true, force: true }); }
});
