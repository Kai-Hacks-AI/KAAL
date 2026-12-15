/*---
id: TC102
guid: 2e676cda-7381-4aee-9353-d30288fe3cb5
verifies: [36bc0733-c9cd-4666-8c75-a70ea86e5377]
hosts:
  abstraction: os
target: [real]
---*/
// REQ10 item 11, through the public library only. OS agnostic: the same inputs and the same expected answers on every host; where the host cannot create a file name with a backslash, that one step is not made (decided by what the host allowed, never by its name).
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileName, listFiles, relativePath } from '@kaihacksai/kaal-hosts';

const code = (f: () => unknown) => { try { f(); } catch (e) { return (e as { code?: string }).code; } return undefined; };

test('TC102 verifies REQ10: the same relative path and file name for every spelling of a path', () => {
  for (const form of ['runs/a/b/out.json', 'runs\\a\\b\\out.json', 'runs/a\\b//out.json', './runs/./a/b/out.json', 'runs/a/x/../b/out.json']) {
    assert.equal(relativePath('', form), 'runs/a/b/out.json', form);
    assert.equal(fileName(form), 'out.json', form);
  }
  assert.equal(relativePath('C:\\work\\repo', 'C:/work/repo/runs\\x.json'), 'runs/x.json');
  assert.equal(relativePath('c:/work', 'C:\\work\\y'), 'y');
  assert.equal(relativePath('/work/repo/', '/work//repo'), '');
  assert.equal(fileName('/work/dir/'), 'dir');
  assert.equal(fileName('\\'), '');
});

test('TC102 verifies REQ10: a path not below the root is null', () => {
  assert.equal(relativePath('/work/repo', '/work/other/x'), null);
  assert.equal(relativePath('/work/repo', '/work/repo/../x'), null);
  assert.equal(relativePath('/work/repo', '/work/repo/../repo/x'), null, 'a path that left the root and came back in is not below it');
  assert.equal(relativePath('/work/repo', '/work/repo/a/../b'), 'b');
  assert.equal(relativePath('C:\\work', 'D:\\work\\x'), null);
  assert.equal(relativePath('work', '/work/x'), null);
  assert.equal(relativePath('a', '../a/x'), null);
});

test('TC102 verifies REQ10: listFiles gives one sorted, slash-separated listing and names what it refuses', () => {
  const root = mkdtempSync(join(tmpdir(), 'hosts-list-'));
  mkdirSync(join(root, 'b', 'c'), { recursive: true });
  writeFileSync(join(root, 'b', 'c', 'z.txt'), 'z');
  writeFileSync(join(root, 'b', 'a.txt'), 'a');
  writeFileSync(join(root, 'A.txt'), 'A');
  assert.deepEqual(listFiles(root), ['A.txt', 'b/a.txt', 'b/c/z.txt']);
  assert.equal(code(() => listFiles(join(root, 'A.txt'))), 'NOT_A_DIRECTORY');
  assert.equal(code(() => listFiles(join(root, 'absent'))), 'NOT_A_DIRECTORY');
  let made = true;
  try { writeFileSync(join(root, 'we\\ird'), 'x'); } catch { made = false; }
  if (made) assert.equal(code(() => listFiles(root)), 'INVALID_PATH');
  const other = mkdtempSync(join(tmpdir(), 'hosts-list-'));
  mkdirSync(join(other, 'd'));
  symlinkSync(join(other, 'd'), join(other, 'link'), 'junction');
  assert.equal(code(() => listFiles(other)), 'UNSUPPORTED_ENTRY');
});
