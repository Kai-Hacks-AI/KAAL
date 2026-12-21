/*---
id: TC93
guid: 0c185665-8ef2-411c-865d-755d40f73c30
verifies: [77aa4245-ea0b-42c4-8352-282f978980ff]
---*/
// CHG37 GAP1: the bundled HOSTS is built from one explicitly identified source commit that carries HOSTS CHG28, and its provenance and
// integrity are recorded so that anyone can rebuild it and compare. The record is 14-operations/hosts-dependency.md. The version stays the
// declared 0.0.1-rc.2, and the record says that bundling it neither releases rc.2 nor selects its candidate.
// npm's sha512 integrity is npm's own format, not a KAAL digest, so it is computed as npm computes it.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { report } from '../../../11-requirements/fixtures/pick-pack.ts';

// The source this Change names: the last commit that changed packages/kaal-hosts on main when it was planned, and HOSTS' tree there.
const SOURCE = '002888f78f58e2c7301bee58a43790a67cf98b86';
const TREE = '5affad432568ec2bffe17c72c76258183fa6e934';
const TARBALL = 'vendor/kaihacksai-kaal-hosts-0.0.1-rc.2.tgz';

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url));
const repo = fileURLToPath(new URL('../../../../../', import.meta.url));
const git = (...args: string[]) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim();
const note = () => readFileSync(join(packageRoot, '14-operations/hosts-dependency.md'), 'utf8');
const field = (pattern: RegExp, what: string) => { const m = pattern.exec(note()); assert.ok(m, `hosts-dependency.md records the ${what}`); return m![1]; };
const recorded = () => ({
  commit: field(/source commit `([0-9a-f]{40})`/, 'source commit'),
  tree: field(/HOSTS tree `([0-9a-f]{40})`/, 'tree of packages/kaal-hosts at the source commit'),
  tarball: field(/tarball integrity `(sha512-[A-Za-z0-9+/=]+)`/, 'tarball integrity'),
  content: field(/content integrity `(sha512-[A-Za-z0-9+/=]+)`/, 'content integrity'),
});
const lockEntry = () => JSON.parse(readFileSync(join(packageRoot, 'package-lock.json'), 'utf8')).packages['node_modules/@kaihacksai/kaal-hosts'];

test('GAP1: the record names the source commit this Change names, and the tree of packages/kaal-hosts there', () => {
  const r = recorded();
  assert.equal(r.commit, SOURCE, 'the bundle is built from the source commit this Change names');
  assert.equal(r.tree, TREE, 'the record names the tree of packages/kaal-hosts at that commit');
  assert.equal(git('rev-parse', `${r.commit}:packages/kaal-hosts`), r.tree, 'the recorded tree is the tree at the recorded commit');
  assert.equal(execFileSync('git', ['-C', repo, 'merge-base', '--is-ancestor', r.commit, 'HEAD']).length, 0, 'the source commit is in the history of this delivery');
});

test('GAP1: the source commit carries HOSTS CHG28, the provenance source', () => {
  const npmjs = git('show', `${recorded().commit}:packages/kaal-hosts/13-source/npmjs.ts`);
  assert.match(npmjs, /gitCommit/, 'observeProvenance at the source commit reads the commit a provenance statement names');
  assert.match(npmjs, /source: Source \| null/, 'and reports it as `source`');
});

test('GAP1: the lock, the record and the vendored tarball state one integrity, and the tarball is the declared version', () => {
  const r = recorded(), lock = lockEntry();
  assert.equal(lock.resolved, `file:${TARBALL}`, 'the lock resolves HOSTS from the vendored tarball');
  assert.equal(lock.version, '0.0.1-rc.2');
  const actual = `sha512-${createHash('sha512').update(readFileSync(join(packageRoot, TARBALL))).digest('base64')}`;
  assert.equal(lock.integrity, actual, 'the lock records the integrity of the vendored tarball');
  assert.equal(r.tarball, actual, 'the record states the same tarball integrity');
  const manifest = JSON.parse(execFileSync('tar', ['-xOzf', join(packageRoot, TARBALL), 'package/package.json'], { encoding: 'utf8' }));
  assert.equal(manifest.version, '0.0.1-rc.2', 'the bundled HOSTS declares the version HOSTS declares; no version is invented');
  const own = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  assert.equal(own.dependencies['@kaihacksai/kaal-hosts'], '0.0.1-rc.2');
  assert.ok(own.bundleDependencies.includes('@kaihacksai/kaal-hosts'), 'HOSTS stays bundled until it is published (CHG36)');
});

test('GAP1: the record says that bundling the declared version neither releases rc.2 nor selects its candidate', () => {
  const text = note();
  assert.match(text, /does not release `0\.0\.1-rc\.2`/, 'no release is implied');
  assert.match(text, /does not select the rc\.2 release candidate/, 'no candidate is selected');
});

test('GAP1: PACKAGES\' own Pick, run on a Git archive of the source commit, gives the recorded content integrity', (t) => {
  const r = recorded();
  const tool = setup(t);
  const dir = mkdtempSync(join(tmpdir(), 'kaal-hosts-source-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync('sh', ['-c', `git -C "${repo}" archive ${r.commit} packages/kaal-hosts | tar -x -C "${dir}"`]);
  const picked = tool.command('pick', join(dir, 'packages/kaal-hosts'));
  assert.equal(picked.status, 0, picked.stderr);
  assert.equal(report(picked.stdout).contentIntegrity, r.content, 'the bundle can be rebuilt from its recorded source and compared');
});
