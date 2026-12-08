/*---
id: TC48
guid: ea2f279a-83f1-439a-b3cb-91f5c0173588
verifies: [594a90e2-6a95-4ca5-866d-9adca4c2ef11]
---*/
// Change Case of CHG27: it dies with the Change. It runs the identify block of the workflow source on a synthetic repository.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const hosts = readFileSync(new URL('../../../wiring/workflows/kaal-hosts.yml', import.meta.url), 'utf8');
const a = hosts.indexOf('files=$(git diff');
const b = hosts.indexOf('\n\n  prepare-hosts', a);
assert.ok(a >= 0 && b > a, 'the identify block is found');
const block = hosts.slice(a, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
const outputs = (t: string) => Object.fromEntries(t.split('\n').filter((l) => /^[a-z]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));

test('GAP1: a branch that is behind main is not a HOSTS change, and a real HOSTS change is still listed', () => {
  const repo = mkdtempSync(join(tmpdir(), 'chg27-'));
  const git = (...args: string[]) => spawnSync('git', args, { cwd: repo, encoding: 'utf8' });
  const put = (file: string, text: string) => { mkdirSync(join(repo, file.split('/').slice(0, -1).join('/') || '.'), { recursive: true }); writeFileSync(join(repo, file), text); };
  git('init', '-q', '-b', 'main'); git('config', 'user.email', 'a@b.c'); git('config', 'user.name', 'n');
  put('README.md', '1'); git('add', '-A'); git('commit', '-qm', 'base');
  const fork = git('rev-parse', 'HEAD').stdout.trim();
  // The pull request branch leaves main here and changes something that is not HOSTS.
  git('checkout', '-q', '-b', 'pr'); put('docs/x.md', 'pr'); git('add', '-A'); git('commit', '-qm', 'pr');
  const prHead = git('rev-parse', 'HEAD').stdout.trim();
  // Meanwhile main moves ahead and gains HOSTS files the branch does not have.
  git('checkout', '-q', 'main'); put('packages/kaal-hosts/package.json', '{}'); git('add', '-A'); git('commit', '-qm', 'hosts lands');
  const mainTip = git('rev-parse', 'HEAD').stdout.trim();
  const decide = (head: string) => {
    writeFileSync(join(repo, 'out'), ''); writeFileSync(join(repo, 'sum'), '');
    const r = spawnSync('bash', ['-e', '-c', block], { cwd: repo, env: { ...process.env, BASE_SHA: mainTip, HEAD_SHA: head, GITHUB_OUTPUT: join(repo, 'out'), GITHUB_STEP_SUMMARY: join(repo, 'sum') }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const o = outputs(readFileSync(join(repo, 'out'), 'utf8'));
    return { changed: o.changed, decision: JSON.parse(o.decision) };
  };
  const behind = decide(prHead);
  assert.equal(behind.changed, 'false', 'a branch that is behind main and touches nothing of HOSTS is no HOSTS change');
  assert.deepEqual(behind.decision.files, [], 'no file is listed');
  // A branch that really changes HOSTS, also behind main, lists exactly its own file.
  git('checkout', '-q', 'pr'); put('packages/kaal-hosts/own.ts', 'mine'); git('add', '-A'); git('commit', '-qm', 'pr hosts');
  const real = decide(git('rev-parse', 'HEAD').stdout.trim());
  assert.equal(real.changed, 'true', 'a pull request that changes HOSTS is a HOSTS change');
  assert.deepEqual(real.decision.files, ['packages/kaal-hosts/own.ts'], 'exactly its own file, not what main gained');
  assert.ok(fork.length > 0);
});

test('GAP1: the workflow also runs in the merge queue, with the base and head of the merge group', () => {
  assert.match(hosts, /^ {2}merge_group:\n {4}types: \[checks_requested\]/m, 'the workflow triggers on merge_group, as the CodeQL workflow does');
  assert.match(hosts, /github\.event\.merge_group\.base_sha/, 'the base of a merge group is read');
  assert.match(hosts, /github\.event\.merge_group\.head_sha/, 'the head of a merge group is read');
  const rows = hosts.slice(hosts.indexOf('jobs:'));
  assert.doesNotMatch(rows, /github\.event\.pull_request\.(base|head)\.sha/, 'no row names a pull request field: the base and head are workflow-level values');
});

test('GAP1: every row checks out the merge result (github.sha), never the bare head of the pull request', () => {
  const refs = [...hosts.matchAll(/uses: actions\/checkout@[^\n]*\n(?:[^\n]*\n){0,4}?\s+ref: ([^\n]+)/g)].map((m) => m[1].trim());
  const checkouts = hosts.match(/uses: actions\/checkout@/g)?.length ?? 0;
  assert.ok(checkouts > 0 && refs.length === checkouts, 'every checkout names its ref');
  for (const ref of refs) assert.equal(ref, '${{ github.sha }}', 'the checkout is the merge result');
});
