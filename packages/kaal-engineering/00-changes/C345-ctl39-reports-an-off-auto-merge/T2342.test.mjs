// Case engineering/T2342 tests: engineering/F282
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const JUDGE = join(repo, 'engineering/release-management/05-src/lineage/judge-auto-merge.mjs');
const git = (cwd, ...a) => { const r = spawnSync('git', a, { cwd, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
export const id = 'engineering/T2342';
export const tests = ['engineering/F282'];
export const title = 'at the CTL39 entry point a pull request whose auto-merge is off or was disabled is REPORT, an armed one is PASS, a draft does not apply, and an unreadable state is UNKNOWN';
export async function run() {
  const dir = mkdtempSync(join(tmpdir(), 'ctl39-'));
  try {
    git(dir, 'init', '-q', '-b', 'main'); git(dir, 'config', 'user.email', 'a@b.c'); git(dir, 'config', 'user.name', 'n');
    writeFileSync(join(dir, 'a'), 'a'); git(dir, 'add', 'a'); git(dir, 'commit', '-qm', 'base'); git(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    git(dir, 'checkout', '-qb', 'feature'); writeFileSync(join(dir, 'b'), 'b'); git(dir, 'add', 'b'); git(dir, 'commit', '-qm', 'head');
    const head = git(dir, 'rev-parse', 'HEAD'); git(dir, 'update-ref', 'refs/remotes/origin/feature', head);
    const entry = (env, args = ['--head', head, '--base-ref', 'main']) => spawnSync(process.execPath, ['--experimental-strip-types', JUDGE, ...args], { cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH, KAAL_HEAD_REF: 'feature', ...env } });
    const say = (r) => `${r.stdout}${r.stderr}`;
    assert.match(say(entry({ KAAL_DEFAULT: 'main', KAAL_AUTO_MERGE: 'squash' })), /: PASS/, 'an armed pull request is PASS');
    assert.match(say(entry({ KAAL_DEFAULT: 'main', KAAL_AUTO_MERGE: '' })), /: REPORT/, 'a pull request whose auto-merge is off or was disabled is REPORT, never "nothing to judge"');
    assert.match(say(entry({ KAAL_DEFAULT: 'main', KAAL_AUTO_MERGE: '', KAAL_DRAFT: 'true' })), /does not apply/, 'a draft does not apply');
    assert.match(say(entry({ KAAL_AUTO_MERGE: '' }, [])), /: UNKNOWN/, 'an unreadable state is UNKNOWN, never a pass');
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
