/*---
id: TC640
guid: 61bc0cbc-af1b-4236-ab52-af135a7051e3
verifies: [eb141f47-c7fd-4b46-9b6f-1c6c98fb6a6e]
---*/
// Change Test Case of CHG49: it dies with the Change. The real sync-fact.sh runs in temporary Git repositories.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const script = join(repo, 'engineering/13-source/github/scripts/sync-fact.sh');

const git = (cwd: string, ...a: string[]) => execFileSync('git', a, { cwd, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } }).trim();
const commit = (cwd: string, file: string, text: string) => { writeFileSync(join(cwd, file), text); git(cwd, 'add', '-A'); git(cwd, 'commit', '-qm', file); return git(cwd, 'rev-parse', 'HEAD'); };
// main has one commit; the collector branches from it; both then move on separately.
const world = () => {
  const d = mkdtempSync(join(tmpdir(), 'chg49-')); git(d, 'init', '-q', '-b', 'main');
  commit(d, 'a.txt', 'a'); git(d, 'checkout', '-q', '-b', 'collector');
  const base = commit(d, 'c.txt', 'c');
  git(d, 'checkout', '-q', 'main'); const main = commit(d, 'm.txt', 'm');
  git(d, 'checkout', '-q', 'collector');
  return { d, base, main };
};
const ask = (d: string, base: string, head: string, main: string) => { const r = spawnSync('bash', [script, base, head, main], { cwd: d, encoding: 'utf8' }); return { code: r.status, out: r.stdout.trim() }; };

test('GAP2: main merged in and nothing else is a sync', () => {
  const w = world(); git(w.d, 'merge', '-q', '--no-edit', 'main'); const head = git(w.d, 'rev-parse', 'HEAD');
  const r = ask(w.d, w.base, head, w.main); assert.equal(r.out, 'sync'); assert.equal(r.code, 0);
});

test('GAP2: main taken at an older commit, not its tip, is still a sync', () => {
  const w = world(); const older = git(w.d, 'rev-parse', 'main~0'); commit(w.d, 'noop.txt', 'n'); git(w.d, 'checkout', '-q', 'main'); const tip = commit(w.d, 'm2.txt', 'm2'); git(w.d, 'checkout', '-q', 'collector');
  git(w.d, 'reset', '-q', '--hard', w.base); git(w.d, 'merge', '-q', '--no-edit', older); const r = ask(w.d, w.base, git(w.d, 'rev-parse', 'HEAD'), tip);
  assert.equal(r.out, 'sync'); assert.equal(r.code, 0);
});

test('GAP2: a merge that also carries a hand-added change is not a sync', () => {
  const w = world(); git(w.d, 'merge', '-q', '--no-commit', '--no-ff', 'main'); writeFileSync(join(w.d, 'extra.txt'), 'x'); git(w.d, 'add', '-A'); git(w.d, 'commit', '-qm', 'merge plus extra');
  const r = ask(w.d, w.base, git(w.d, 'rev-parse', 'HEAD'), w.main); assert.match(r.out, /^not-sync \(/); assert.equal(r.code, 1);
});

test('GAP2: a plain commit is not a sync', () => {
  const w = world(); const head = commit(w.d, 'd.txt', 'd');
  const r = ask(w.d, w.base, head, w.main); assert.match(r.out, /^not-sync \(/); assert.equal(r.code, 1);
});

test('GAP2: merging a branch that is not main is not a sync', () => {
  const w = world(); git(w.d, 'checkout', '-q', '-b', 'other', 'main~1'); const o = commit(w.d, 'o.txt', 'o'); git(w.d, 'checkout', '-q', 'collector');
  git(w.d, 'merge', '-q', '--no-edit', 'other'); const r = ask(w.d, w.base, git(w.d, 'rev-parse', 'HEAD'), w.main);
  assert.ok(o); assert.match(r.out, /^not-sync \(/); assert.equal(r.code, 1);
});

test('GAP2: a head whose first parent is not the base is not a sync', () => {
  const w = world(); const later = commit(w.d, 'later.txt', 'l'); git(w.d, 'merge', '-q', '--no-edit', 'main');
  const r = ask(w.d, w.base, git(w.d, 'rev-parse', 'HEAD'), w.main); assert.ok(later); assert.match(r.out, /^not-sync \(/); assert.equal(r.code, 1);
});

test('GAP2: an unreadable revision is UNKNOWN, never a yes', () => {
  const w = world(); const r = ask(w.d, w.base, 'not-a-revision', w.main);
  assert.match(r.out, /^UNKNOWN \(/); assert.equal(r.code, 2);
});
