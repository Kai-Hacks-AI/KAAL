/*---
id: TC601
guid: 03278c7a-bfcb-4a71-b6ba-e2c46e3adbae
verifies: [640060d1-7cc5-4e95-a463-728201a0567f]
---*/
// Change Case of CHG30: it dies with the Change. It runs the guard block of the workflow in a real Git history.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, chmodSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../wiring/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const cut = (begin: string, end: string) => {
  const a = y.indexOf(begin), b = y.indexOf(end);
  assert.ok(a >= 0 && b > a, `${begin} block is found`);
  return y.slice(y.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};

const git = (dir: string, ...a: string[]) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: dir, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
// main: a source commit holding the package, then a later commit that adds the authorization naming the source commit.
const history = (mutate?: (dir: string) => void, authFields: Record<string, unknown> = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg30-'));
  git(dir, 'init', '-q', '-b', 'main');
  mkdirSync(join(dir, 'packages/kaal-x/skills'), { recursive: true });
  writeFileSync(join(dir, 'packages/kaal-x/package.json'), JSON.stringify({ name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0' }));
  writeFileSync(join(dir, 'packages/kaal-x/skills/a.md'), 'content\n');
  git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'source');
  const source = git(dir, 'rev-parse', 'HEAD');
  mutate?.(dir);
  mkdirSync(join(dir, 'packages/kaal-x/14-operations/releases/0.0.1-rc.0'), { recursive: true });
  const auth = 'packages/kaal-x/14-operations/releases/0.0.1-rc.0/authorization.json';
  writeFileSync(join(dir, auth), JSON.stringify({ sourceRevision: source, name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0', distTag: 'next', registry: 'https://registry.npmjs.org/', ...authFields }));
  git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'authorization');
  return { dir, source, head: git(dir, 'rev-parse', 'HEAD'), auth };
};
const guard = (h: { dir: string; head: string; auth: string }, env: Record<string, string> = {}) => {
  const dir = h.dir; mkdirSync(join(dir, 'bin'), { recursive: true });
  writeFileSync(join(dir, 'bin/npm'), '#!/bin/sh\necho "$@" >> "$NPM_LOG"\n'); chmodSync(join(dir, 'bin/npm'), 0o755);
  mkdirSync(join(dir, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(dir, 'engineering/.kaal/config/publishing.json'), JSON.stringify({ registry: 'https://registry.npmjs.org/', prereleaseDistTag: 'next' }));
  const r = spawnSync('bash', ['-e', '-c', cut('# guard-begin', '# guard-end')], { cwd: dir, encoding: 'utf8', env: { PATH: `${join(dir, 'bin')}:${process.env.PATH}`, NPM_LOG: join(dir, 'npm.log'), GITHUB_REF: 'refs/heads/main', GITHUB_SHA: h.head, HEAD_REV: h.head, AUTHORIZATION: h.auth, PACKAGE: 'packages/kaal-x', MODE: 'stage', ...env } });
  let calls = ''; try { calls = readFileSync(join(dir, 'npm.log'), 'utf8'); } catch { /* never called */ }
  return { status: r.status, calls, out: r.stderr };
};

test('GAP1: an authorization committed after its source revision is accepted when main descends from it and the package is unchanged', () => {
  const h = history();
  assert.notEqual(h.source, h.head, 'the dispatched commit is not the source commit');
  const r = guard(h);
  assert.equal(r.status, 0, r.out);
});

test('GAP1: it is refused, before any registry action, when the source revision is missing, unknown or not an ancestor of main, or the package changed after it', () => {
  for (const [why, h] of [
    ['a missing source revision', history(undefined, { sourceRevision: undefined })],
    ['a source revision that is not a SHA', history(undefined, { sourceRevision: 'main' })],
    ['a source revision that main does not descend from', history(undefined, { sourceRevision: 'f'.repeat(40) })],
    ['a package that changed after the source revision', history((d) => writeFileSync(join(d, 'packages/kaal-x/skills/a.md'), 'changed\n'))],
  ] as const) {
    const r = guard(h);
    assert.notEqual(r.status, 0, `${why} is refused`);
    assert.equal(r.calls, '', `${why}: the registry was not touched`);
  }
});

test('GAP1: the old self-naming field no longer satisfies the guard', () => {
  const h = history(undefined, { sourceRevision: undefined });
  const p = join(h.dir, h.auth); const a = JSON.parse(readFileSync(p, 'utf8')); a.revision = h.head; writeFileSync(p, JSON.stringify(a));
  assert.notEqual(guard(h).status, 0, 'naming the dispatched commit in `revision` is not an authorization');
});
