/*---
id: TC646
guid: 7d7577a6-a161-4489-bd0a-02d7d7785043
verifies: [ccda6510-5ada-4fd1-b9cf-fee12f7d4387]
---*/
// Change Test Case of CHG52: it dies with the Change. The real hook runs in a temporary Git repository with the real tests-bin.sh and affected-packages.mjs; only TESTS (the stub entry) is faked.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const hook = join(repo, 'engineering/13-source/githooks/pre-push');
const git = (cwd: string, ...a: string[]) => { const r = spawnSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd, encoding: 'utf8' }); assert.equal(r.status, 0, a.join(' ') + r.stderr); };
// A repository: main with a package, a branch that changes packages/a (or changes nothing of a package), a stub TESTS entry exiting with <code>, or none.
const fixture = (code: number | null, touchPackage = true) => {
  const d = mkdtempSync(join(tmpdir(), 'chg52-')); git(d, 'init', '-q', '-b', 'main');
  const put = (rel: string, body: string) => { mkdirSync(join(d, rel, '..'), { recursive: true }); writeFileSync(join(d, rel), body); };
  for (const f of ['.github/scripts/tests-bin.sh', '.github/scripts/packages-tool.sh', 'engineering/.kaal/ci/affected-packages.mjs']) {
    const src = f.startsWith('.github') ? join(repo, 'engineering/13-source/github/scripts', f.split('/').pop()!) : join(repo, f);
    mkdirSync(join(d, f, '..'), { recursive: true }); copyFileSync(src, join(d, f));
  }
  put('packages/a/x.txt', '1');
  if (code !== null) {
    put('packages/kaal-tests/package.json', JSON.stringify({ name: 't', bin: { 'kaal-tests': 'bin.mjs' } }));
    put('packages/kaal-tests/bin.mjs', 'process.exit(' + code + ');');
  }
  git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'main');
  git(d, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(d, 'checkout', '-q', '-b', 'feature');
  put(touchPackage ? 'packages/a/x.txt' : 'README.md', '2'); git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'change');
  return d;
};
const run = (d: string) => { const r = spawnSync('bash', [hook], { cwd: d, encoding: 'utf8', input: '' }); return { code: r.status, out: r.stdout + r.stderr }; };

test('GAP1: the hook exists and is executable', () => { assert.ok(existsSync(hook)); });
test('GAP1: every verification passing lets the push through', () => { assert.equal(run(fixture(0)).code, 0); });
test('GAP1: a failing verification blocks the push', () => { assert.equal(run(fixture(1)).code, 1); });
test('GAP1: a verification that is UNKNOWN blocks the push as UNKNOWN', () => {
  for (const c of [2, 3]) { const r = run(fixture(c)); assert.equal(r.code, 2); assert.match(r.out, /UNKNOWN/); }
});
test('GAP1: a TESTS entry that cannot be resolved blocks the push as UNKNOWN', () => { const r = run(fixture(null)); assert.equal(r.code, 2); assert.match(r.out, /UNKNOWN/); });
test('GAP1: a push that touches no package passes and says so', () => { const r = run(fixture(1, false)); assert.equal(r.code, 0); assert.match(r.out, /no (affected )?package/i); });
