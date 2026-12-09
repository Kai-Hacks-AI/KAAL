/*---
id: TC83
guid: 2c710f79-33a8-47eb-8a92-c580532b8154
verifies: [d262c431-1be3-46c9-bd0c-42335c11dd64]
hosts:
  abstraction: os
target: [real]
---*/
// REQ16, files, through the public library only: temporary folders and forced removal (with the Windows handle retry), move, links and path inspection.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readlinkSync, realpathSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { HostsError, inspectPath, makeLink, makeTempDir, moveEntry, removeTree, systemTempDir } from '@kaihacksai/kaal-hosts';
import type { PathInfo } from '@kaihacksai/kaal-hosts';

const win = process.platform === 'win32';
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const temp = (t: TestContext): string => { const r = makeTempDir('hosts-tc83-'); assert.equal(r.outcome, 'PASS'); const path = (r.detail as { path: string }).path; t.after(() => removeTree(path)); return path; };
const info = (path: string) => { const r = inspectPath(path); assert.equal(r.outcome, 'PASS'); return r.detail as PathInfo; };

test('TC83 verifies REQ16: temporary folders are unique, new, and under the system temporary folder', (t) => {
  assert.equal(systemTempDir(), realpathSync(tmpdir()));
  const a = temp(t); const b = temp(t);
  assert.notEqual(a, b);
  assert.ok(a.startsWith(systemTempDir()) && statSync(a).isDirectory());
  assert.match(a.slice(systemTempDir().length), /hosts-tc83-/);
  assert.throws(() => makeTempDir('a/b'), (e) => e instanceof HostsError && e.code === 'USAGE');
});

test('TC83 verifies REQ16: removeTree removes a tree with a read-only entry and treats an absent path as already removed', (t) => {
  const dir = temp(t);
  mkdirSync(join(dir, 'tree', 'sub'), { recursive: true });
  writeFileSync(join(dir, 'tree', 'sub', 'ro.txt'), 'x');
  chmodSync(join(dir, 'tree', 'sub', 'ro.txt'), 0o444);
  if (!win) chmodSync(join(dir, 'tree', 'sub'), 0o555);
  const gone = removeTree(join(dir, 'tree'));
  assert.equal(gone.outcome, 'PASS', JSON.stringify(gone));
  assert.deepEqual(gone.detail, { removed: true });
  assert.equal(existsSync(join(dir, 'tree')), false);
  assert.deepEqual(removeTree(join(dir, 'tree')).detail, { removed: false });
  writeFileSync(join(dir, 'one.txt'), 'x');
  assert.equal(removeTree(join(dir, 'one.txt')).outcome, 'PASS');
  assert.throws(() => removeTree(''), (e) => e instanceof HostsError && e.code === 'USAGE');
});

// A child that holds a folder as its working directory keeps it in use on Windows for as long as it runs.
function holder(dir: string, ms: number): Promise<{ stop: () => void }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['-e', `process.stdout.write('ready'); setTimeout(() => {}, ${ms})`], { cwd: dir, stdio: ['ignore', 'pipe', 'ignore'] });
    child.once('error', reject);
    child.stdout.once('data', () => resolve({ stop: () => child.kill() }));
  });
}

test('TC83 verifies REQ16: removal succeeds while a folder is briefly held (on Windows it retries until the handle is released; elsewhere nothing holds it)', async (t) => {
  const dir = temp(t);
  const held = join(dir, 'held');
  mkdirSync(held);
  const h = await holder(held, 700);
  t.after(() => h.stop());
  const r = removeTree(held);
  assert.equal(r.outcome, 'PASS', JSON.stringify(r));
  assert.equal(existsSync(held), false);
});

test('TC83 verifies REQ16: a handle that stays held is reported, not hidden (Windows; other systems let the folder go at once)', async (t) => {
  const dir = temp(t);
  const held = join(dir, 'held');
  mkdirSync(held);
  const h = await holder(held, 30000);
  t.after(() => h.stop());
  const r = removeTree(held);
  if (win) {
    assert.equal(r.outcome, 'FAIL');
    assert.deepEqual(codes(r), ['still-in-use']);
    assert.equal(existsSync(held), true);
  } else {
    assert.equal(r.outcome, 'PASS');
    assert.equal(existsSync(held), false);
  }
});

test('TC83 verifies REQ16: moveEntry renames a file and a folder, and reports an existing target or a missing source plainly', (t) => {
  const dir = temp(t);
  writeFileSync(join(dir, 'a.txt'), 'a');
  mkdirSync(join(dir, 'd')); writeFileSync(join(dir, 'd', 'in.txt'), 'in');
  assert.equal(moveEntry(join(dir, 'a.txt'), join(dir, 'b.txt')).outcome, 'PASS');
  assert.equal(readFileSync(join(dir, 'b.txt'), 'utf8'), 'a');
  assert.equal(existsSync(join(dir, 'a.txt')), false);
  assert.equal(moveEntry(join(dir, 'd'), join(dir, 'e')).outcome, 'PASS');
  assert.equal(readFileSync(join(dir, 'e', 'in.txt'), 'utf8'), 'in');
  writeFileSync(join(dir, 'c.txt'), 'c');
  const clash = moveEntry(join(dir, 'c.txt'), join(dir, 'b.txt'));
  assert.deepEqual([clash.outcome, ...codes(clash)], ['FAIL', 'target-exists']);
  assert.equal(readFileSync(join(dir, 'b.txt'), 'utf8'), 'a', 'the existing target is not replaced');
  const missing = moveEntry(join(dir, 'nope'), join(dir, 'x'));
  assert.deepEqual([missing.outcome, ...codes(missing)], ['FAIL', 'source-absent']);
});

test('TC83 verifies REQ16: a hard link shares content, and a junction or symbolic link to a folder resolves', (t) => {
  const dir = temp(t);
  writeFileSync(join(dir, 'file.txt'), 'shared');
  mkdirSync(join(dir, 'real')); writeFileSync(join(dir, 'real', 'in.txt'), 'in');
  assert.equal(makeLink('hard', join(dir, 'file.txt'), join(dir, 'hard.txt')).outcome, 'PASS');
  writeFileSync(join(dir, 'file.txt'), 'changed');
  assert.equal(readFileSync(join(dir, 'hard.txt'), 'utf8'), 'changed');
  assert.equal(statSync(join(dir, 'hard.txt')).ino, statSync(join(dir, 'file.txt')).ino);
  assert.equal(makeLink('junction', join(dir, 'real'), join(dir, 'junction')).outcome, 'PASS');
  assert.equal(readFileSync(join(dir, 'junction', 'in.txt'), 'utf8'), 'in');
  assert.ok(lstatSync(join(dir, 'junction')).isSymbolicLink());
  const sym = makeLink('symbolic', join(dir, 'real'), join(dir, 'sym'));
  if (sym.outcome === 'PASS') assert.equal(readFileSync(join(dir, 'sym', 'in.txt'), 'utf8'), 'in');
  else { assert.equal(win, true, 'only Windows may refuse a symbolic link, for want of the privilege'); assert.deepEqual(codes(sym), ['link-refused']); }
});

test('TC83 verifies REQ16: makeLink reports an existing path, a missing target and an invalid kind', (t) => {
  const dir = temp(t);
  writeFileSync(join(dir, 'file.txt'), 'x');
  const exists = makeLink('hard', join(dir, 'file.txt'), join(dir, 'file.txt'));
  assert.deepEqual([exists.outcome, ...codes(exists)], ['FAIL', 'path-exists']);
  const absent = makeLink('hard', join(dir, 'nope'), join(dir, 'new'));
  assert.deepEqual([absent.outcome, ...codes(absent)], ['FAIL', 'target-absent']);
  assert.throws(() => makeLink('soft' as never, 'a', 'b'), (e) => e instanceof HostsError && e.code === 'USAGE');
});

test('TC83 verifies REQ16: inspectPath describes the entry itself and never follows a link; only realPath resolves', (t) => {
  const dir = temp(t);
  writeFileSync(join(dir, 'file.txt'), 'twelve bytes');
  mkdirSync(join(dir, 'folder'));
  const f = info(join(dir, 'file.txt'));
  assert.deepEqual([f.kind, f.size, f.realPath], ['file', 12, realpathSync(join(dir, 'file.txt'))]);
  assert.equal(typeof f.mode, 'number');
  assert.equal(info(join(dir, 'folder')).kind, 'folder');
  assert.deepEqual(info(join(dir, 'nope')), { kind: 'absent', realPath: null });
  assert.equal(makeLink('junction', join(dir, 'folder'), join(dir, 'jl')).outcome, 'PASS');
  const l = info(join(dir, 'jl'));
  assert.equal(l.kind, 'link', 'a link is a link, not what it points to');
  assert.ok(typeof l.linkTarget === 'string' && l.linkTarget.length > 0);
  assert.equal(l.linkTarget, readlinkSync(join(dir, 'jl')));
  assert.equal(l.realPath, realpathSync(join(dir, 'folder')), 'realPath resolves the link');
  // A broken link is still a link; its realPath is null.
  mkdirSync(join(dir, 'gone'));
  assert.equal(makeLink('junction', join(dir, 'gone'), join(dir, 'broken')).outcome, 'PASS');
  assert.equal(removeTree(join(dir, 'gone')).outcome, 'PASS');
  const b = info(join(dir, 'broken'));
  assert.deepEqual([b.kind, b.realPath], ['link', null]);
  // A path that passes through a link reports the entry at the end and resolves it.
  writeFileSync(join(dir, 'folder', 'in.txt'), 'in');
  const through = info(join(dir, 'jl', 'in.txt'));
  assert.deepEqual([through.kind, through.realPath], ['file', realpathSync(join(dir, 'folder', 'in.txt'))]);
  assert.throws(() => inspectPath(''), (e) => e instanceof HostsError && e.code === 'USAGE');
  if (!win) { symlinkSync('file.txt', join(dir, 'fl')); const fl = info(join(dir, 'fl')); assert.deepEqual([fl.kind, fl.linkTarget], ['link', 'file.txt']); }
});
