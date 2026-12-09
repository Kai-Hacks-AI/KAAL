/*---
id: TC81
guid: 2c9a5d7e-41b8-4f36-a0d2-9e57c18b6f43
verifies: [e78c732d-ae3b-4a66-a526-e69b3cfc8745]
hosts:
  abstraction: os
target: [real]
---*/
// REQ18, through the public library only: where an installed package ships a file, with links followed to the resolved package root and contained inside it. Directory links only (a junction on Windows), so no OS needs a privilege.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { HostsError, installedPackagePath } from '@kaihacksai/kaal-hosts';

const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const work = (t: TestContext) => { const dir = mkdtempSync(join(tmpdir(), 'hosts-ipp-')); t.after(() => rmSync(dir, { recursive: true, force: true })); return dir; };
const real = (path: string) => realpathSync(path);
const dirLink = (target: string, path: string): boolean => { try { symlinkSync(target, path, 'junction'); return true; } catch { return false; } };
const pkg = (root: string, name: string) => { const dir = join(root, 'node_modules', ...name.split('/')); mkdirSync(join(dir, 'skills', 'one'), { recursive: true }); writeFileSync(join(dir, 'skills', 'one', 'SKILL.md'), 'skill'); return dir; };

test('TC81 verifies REQ18: a plain package, a scoped package and a hoisted parent are found, with the logical path, the real path and the resolved root', (t) => {
  const ws = work(t);
  const plain = pkg(ws, 'plain');
  const scoped = pkg(ws, '@s/scoped');
  mkdirSync(join(ws, 'app', 'sub'), { recursive: true });
  const a = installedPackagePath(ws, 'plain', 'skills/one');
  assert.equal(a.outcome, 'PASS');
  assert.deepEqual({ ...(a.detail as object) }, { installed: true, shipped: true, logicalPath: join(plain, 'skills', 'one'), realPath: real(join(plain, 'skills', 'one')), packageRoot: real(plain) });
  assert.equal((installedPackagePath(ws, '@s/scoped', 'skills/one/SKILL.md').detail as any).realPath, real(join(scoped, 'skills', 'one', 'SKILL.md')));
  assert.equal((installedPackagePath(join(ws, 'app', 'sub'), 'plain', 'skills').detail as any).packageRoot, real(plain), 'a parent node_modules is found');
});

test('TC81 verifies REQ18: a package reached through a link (pnpm, workspaces) is found and the link target is the resolved root', (t) => {
  const ws = work(t);
  const store = join(ws, '.store', 'plain@1');
  mkdirSync(join(store, 'skills', 'one'), { recursive: true });
  writeFileSync(join(store, 'skills', 'one', 'SKILL.md'), 'skill');
  mkdirSync(join(ws, 'node_modules'), { recursive: true });
  if (!dirLink(store, join(ws, 'node_modules', 'plain'))) return t.skip('UNKNOWN: this host refused to create a directory link');
  const r = installedPackagePath(ws, 'plain', 'skills/one');
  assert.equal(r.outcome, 'PASS');
  assert.equal((r.detail as any).packageRoot, real(store));
  assert.equal((r.detail as any).realPath, real(join(store, 'skills', 'one')));
});

test('TC81 verifies REQ18: an internal link that stays inside the package is followed; one that escapes is refused, in the last part or an earlier part', (t) => {
  const ws = work(t);
  const root = pkg(ws, 'plain');
  mkdirSync(join(root, 'real-skills', 'inner'), { recursive: true });
  mkdirSync(join(ws, 'outside', 'inner'), { recursive: true });
  const sibling = pkg(join(ws, 'other'), 'evil');
  if (!dirLink(join(root, 'real-skills'), join(root, 'inside'))) return t.skip('UNKNOWN: this host refused to create a directory link');
  assert.equal(installedPackagePath(ws, 'plain', 'inside/inner').outcome, 'PASS');
  for (const [name, target, below] of [['to-outside', join(ws, 'outside'), 'inner'], ['to-sibling', sibling, 'skills'], ['to-workspace', ws, 'node_modules']] as const) {
    assert.ok(dirLink(target, join(root, name)));
    const last = installedPackagePath(ws, 'plain', name);
    assert.equal(last.outcome, 'FAIL', name);
    assert.ok(codes(last).includes('escapes-package-root'), name);
    const earlier = installedPackagePath(ws, 'plain', `${name}/${below}`);
    assert.equal(earlier.outcome, 'FAIL', `${name} in an earlier part`);
  }
});

test('TC81 verifies REQ18: containment compares path parts, so a folder that only shares the package name as a prefix is outside', (t) => {
  const ws = work(t);
  const root = pkg(ws, 'pkg');
  mkdirSync(join(ws, 'node_modules', 'pkg-evil', 'skills'), { recursive: true });
  if (!dirLink(join(ws, 'node_modules', 'pkg-evil', 'skills'), join(root, 'lookalike'))) return t.skip('UNKNOWN: this host refused to create a directory link');
  const r = installedPackagePath(ws, 'pkg', 'lookalike');
  assert.equal(r.outcome, 'FAIL');
  assert.ok(codes(r).includes('escapes-package-root'));
});

test('TC81 verifies REQ18: a dangling link and a link loop are reported, and a missing package or path is an observed fact', (t) => {
  const ws = work(t);
  const root = pkg(ws, 'plain');
  const notThere = join(ws, 'not-there');
  if (!dirLink(notThere, join(root, 'dangling'))) return t.skip('UNKNOWN: this host refused to create a directory link');
  const dangling = installedPackagePath(ws, 'plain', 'dangling');
  assert.equal(dangling.outcome, 'FAIL');
  assert.ok(codes(dangling).includes('link-dangling'));
  const through = installedPackagePath(ws, 'plain', 'dangling/inner/SKILL.md');
  assert.equal(through.outcome, 'FAIL', 'a dangling link in an earlier part is not "not shipped"');
  assert.ok(codes(through).includes('link-dangling'));
  if (dirLink(join(root, 'b'), join(root, 'a')) && dirLink(join(root, 'a'), join(root, 'b'))) {
    const loop = installedPackagePath(ws, 'plain', 'a');
    assert.equal(loop.outcome, 'FAIL');
    assert.ok(codes(loop).includes('link-loop'));
  }
  const noPackage = installedPackagePath(ws, 'absent-pkg', 'skills');
  assert.equal(noPackage.outcome, 'PASS');
  assert.equal((noPackage.detail as any).installed, false);
  assert.ok(codes(noPackage).includes('package-not-installed'));
  const noPath = installedPackagePath(ws, 'plain', 'skills/two');
  assert.equal(noPath.outcome, 'PASS');
  assert.deepEqual({ installed: (noPath.detail as any).installed, shipped: (noPath.detail as any).shipped }, { installed: true, shipped: false });
  assert.ok(codes(noPath).includes('path-not-shipped'));
});

test('TC81 verifies REQ18: a `..` part, an absolute path and a name that is not a package name are an invalid invocation', (t) => {
  const ws = work(t);
  pkg(ws, 'plain');
  const usage = (fn: () => unknown) => assert.throws(fn, (e: unknown) => e instanceof HostsError && e.code === 'USAGE');
  usage(() => installedPackagePath(ws, 'plain', '../plain/skills'));
  usage(() => installedPackagePath(ws, 'plain', 'skills/../../x'));
  usage(() => installedPackagePath(ws, 'plain', '/etc/passwd'));
  usage(() => installedPackagePath(ws, 'plain', 'C:\\Windows'));
  usage(() => installedPackagePath(ws, '../plain', 'skills'));
  usage(() => installedPackagePath(ws, 'Not A Name', 'skills'));
  usage(() => installedPackagePath(ws, '', 'skills'));
});

test('TC81 verifies REQ18: containment compares path parts, so a legitimate name that starts with two dots is inside the package', (t) => {
  const ws = work(t);
  const root = pkg(ws, 'plain');
  mkdirSync(join(root, '..metadata', 'deep'), { recursive: true });
  writeFileSync(join(root, '..metadata', 'deep', 'file.txt'), 'x');
  const direct = installedPackagePath(ws, 'plain', '..metadata/deep/file.txt');
  assert.equal(direct.outcome, 'PASS', JSON.stringify(direct));
  assert.equal((direct.detail as any).shipped, true);
  if (!dirLink(join(root, '..metadata'), join(root, 'linked'))) return t.skip('UNKNOWN: this host refused to create a directory link');
  const linked = installedPackagePath(ws, 'plain', 'linked/deep');
  assert.equal(linked.outcome, 'PASS', JSON.stringify(linked));
  assert.equal((linked.detail as any).realPath, real(join(root, '..metadata', 'deep')));
});
