/*---
id: TC48
guid: ea2f279a-83f1-439a-b3cb-91f5c0173588
verifies: [594a90e2-6a95-4ca5-866d-9adca4c2ef11]
---*/
// Change Case of CHG27: it dies with the Change. It runs the identify block of the workflow source on a synthetic repository.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const hosts = readFileSync(new URL('../../../../13-source/github/workflows/kaal-hosts.yml', import.meta.url), 'utf8');
const a = hosts.indexOf('verified=$(git rev-parse HEAD)');
const b = hosts.indexOf('\n\n  prepare-hosts', a);
assert.ok(a >= 0 && b > a, 'the identify block is found');
const block = hosts.slice(a, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
const outputs = (t: string) => Object.fromEntries(t.split('\n').filter((l) => /^[a-z]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));

// engineering/CHG73: the impact is decided from the confs of main, a fixture main-checkout beside the delivery.
const mainCheckout = (repo: string) => {
  const mc = join(repo, 'main-checkout');
  mkdirSync(join(mc, '.github/scripts'), { recursive: true }); mkdirSync(join(mc, '.github/.kaal/config'), { recursive: true }); mkdirSync(join(mc, 'packages/kaal-hosts/.kaal/config'), { recursive: true });
  copyFileSync(new URL('../../../../../.github/scripts/impact.sh', import.meta.url).pathname, join(mc, '.github/scripts/impact.sh'));
  writeFileSync(join(mc, '.github/.kaal/config/hosts.conf'), 'workflow = .github/workflows/kaal-hosts.yml\n');
  writeFileSync(join(mc, 'packages/kaal-hosts/.kaal/config/hosts.conf'), 'change = packages/kaal-hosts/02-changes\n');
};

function repoWith() {
  const repo = mkdtempSync(join(tmpdir(), 'chg27-'));
  const git = (...args: string[]) => { const r = spawnSync('git', args, { cwd: repo, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
  const put = (file: string, text: string) => { mkdirSync(join(repo, file.split('/').slice(0, -1).join('/') || '.'), { recursive: true }); writeFileSync(join(repo, file), text); };
  const commit = (msg: string) => { git('add', '-A'); git('commit', '-qm', msg); return git('rev-parse', 'HEAD'); };
  git('init', '-q', '-b', 'main'); git('config', 'user.email', 'a@b.c'); git('config', 'user.name', 'n');
  put('README.md', '1'); commit('base');
  // The identify block, run at the verified revision HEAD with the event and the base the workflow passes.
  const decide = (event: string, base: string, submitted: string) => {
    writeFileSync(join(repo, 'out'), ''); writeFileSync(join(repo, 'sum'), ''); mainCheckout(repo);
    const r = spawnSync('bash', ['-e', '-c', block], { cwd: repo, env: { ...process.env, RUNNER_TEMP: repo, EVENT_NAME: event, BASE_SHA: base, SUBMITTED_SHA: submitted, GITHUB_OUTPUT: join(repo, 'out'), GITHUB_STEP_SUMMARY: join(repo, 'sum') }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const o = outputs(readFileSync(join(repo, 'out'), 'utf8'));
    return { changed: o.changed, decision: JSON.parse(o.decision) };
  };
  return { git, put, commit, decide };
}

test('GAP1: a branch that is behind main is not a HOSTS change, and a real HOSTS change lists exactly its own files (merge result against its first parent)', () => {
  const { git, put, commit, decide } = repoWith();
  git('checkout', '-q', '-b', 'pr'); put('docs/x.md', 'pr'); const prHead = commit('pr');
  git('checkout', '-q', 'main'); put('packages/kaal-hosts/package.json', '{}'); commit('hosts lands');
  git('checkout', '-q', '-b', 'merge', 'main'); git('merge', '-q', '--no-ff', '-m', 'merge', prHead);
  const behind = decide('pull_request', git('rev-parse', 'main'), prHead);
  assert.equal(behind.changed, 'false', 'a branch that is behind main and touches nothing of HOSTS is no HOSTS change');
  assert.deepEqual(behind.decision.files, []);
  git('checkout', '-q', 'pr'); put('packages/kaal-hosts/own.ts', 'mine'); const real = commit('pr hosts');
  git('checkout', '-q', '-b', 'merge2', 'main'); git('merge', '-q', '--no-ff', '-m', 'merge', real);
  const r = decide('pull_request', git('rev-parse', 'main'), real);
  assert.equal(r.changed, 'true');
  assert.deepEqual(r.decision.files, ['packages/kaal-hosts/own.ts'], 'exactly its own file, not what main gained');
});

test('GAP1: the merge-result diff and the three-dot diff differ when main already gained the same change, and the merge result is the one used', () => {
  const { git, put, commit, decide } = repoWith();
  git('checkout', '-q', '-b', 'pr'); put('packages/kaal-hosts/same.ts', 'same'); const prHead = commit('pr adds the file');
  git('checkout', '-q', 'main'); put('packages/kaal-hosts/same.ts', 'same'); commit('main gained the identical file');
  git('checkout', '-q', '-b', 'merge', 'main'); git('merge', '-q', '--no-ff', '-m', 'merge', prHead);
  const threeDot = git('diff', '--name-only', 'main...' + prHead);
  assert.equal(threeDot, 'packages/kaal-hosts/same.ts', 'the three-dot diff lists the file');
  const r = decide('pull_request', git('rev-parse', 'main'), prHead);
  assert.deepEqual(r.decision.files, [], 'the merge result changes nothing in main, so nothing is listed');
  assert.equal(r.decision.scope, 'pull_request', 'the decision states its scope');
  assert.equal(r.decision.verified, git('rev-parse', 'HEAD'), 'and the revision it verified');
});

test('GAP1: a merge group covers every entry up to and including its own, and the evidence names the submitted and the verified revision', () => {
  const { git, put, commit, decide } = repoWith();
  const base = git('rev-parse', 'HEAD');
  put('packages/kaal-hosts/a.ts', 'a'); const a = commit('entry A changes HOSTS');
  put('docs/b.md', 'b'); const b = commit('entry B changes docs, on top of A');
  put('docs/c.md', 'c'); const c = commit('entry C changes docs, on top of B');
  git('checkout', '-q', b); // the group commit of entry B is verified
  const groupB = decide('merge_group', base, b);
  assert.equal(groupB.changed, 'true', 'entry A, ahead of B, changed HOSTS and is part of what is tested');
  assert.deepEqual(groupB.decision.files, ['packages/kaal-hosts/a.ts']);
  git('checkout', '-q', c);
  assert.equal(decide('merge_group', base, c).changed, 'true', 'and so for C');
  git('checkout', '-q', a);
  assert.deepEqual(decide('merge_group', base, a).decision.files, ['packages/kaal-hosts/a.ts'], 'a group of A alone lists its own file');
  git('checkout', '-q', 'main');
  const ev = decide('merge_group', base, 'deadbeef' + '0'.repeat(32));
  assert.equal(ev.decision.scope, 'merge_group');
  assert.equal(ev.decision.verified, git('rev-parse', 'HEAD'), 'verified is the checked-out revision');
  assert.equal(ev.decision.submitted, 'deadbeef' + '0'.repeat(32), 'submitted is what the queue or the author named, kept apart');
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
  // engineering/CHG73: the one checkout of `main` (path: main-checkout) reads the confs of main; it is never the pull request head either, and it is the only exception.
  const mainRefs = refs.filter((r) => r === 'main');
  assert.ok(mainRefs.length <= 1 && (mainRefs.length === 0 || /ref: main\n\s+path: main-checkout\n/.test(hosts)), 'only the conf checkout of main may name main, with its own path');
  for (const ref of refs.filter((r) => r !== 'main')) assert.equal(ref, '${{ github.sha }}', 'the checkout is the merge result');
});

test('GAP1: the rows that run HOSTS Cases from source choose the fake npmjs target, as they choose the fake GitHub target', () => {
  // CHG75 amendment 3: four rows run HOSTS Cases from source; each names both fake targets itself (equal overall counts would let one row with GitHub only and another with npmjs only cancel).
  const rows = ['verify hosts (proto)', 'verify hosts standard', 'open hosts changes', 'open hosts releases'];
  const jobs = hosts.split(/\n(?=  [a-z][A-Za-z0-9_-]*:\n)/);
  for (const name of rows) {
    const job = jobs.find((j) => j.includes(`\n    name: ${name}\n`));
    assert.ok(job, `the row ${name} exists`);
    assert.match(job, /HOSTS_TARGET_GITHUB: fake/, `${name} chooses the GitHub target`);
    assert.match(job, /HOSTS_TARGET_NPMJS: fake/, `${name} chooses the npmjs target beside it`);
  }
  const github = hosts.match(/HOSTS_TARGET_GITHUB: fake/g)?.length ?? 0;
  const npmjs = hosts.match(/HOSTS_TARGET_NPMJS: fake/g)?.length ?? 0;
  assert.equal(github, rows.length, 'no other row chooses the GitHub target');
  assert.equal(npmjs, rows.length, 'and no other row chooses the npmjs target');
});

test('GAP1: a git diff that fails is a failed identify row, never "no HOSTS change"', () => {
  const { git, put, commit } = repoWith();
  put('docs/x.md', 'x'); commit('a commit');
  const repo = git('rev-parse', '--show-toplevel');
  writeFileSync(join(repo, 'out'), ''); writeFileSync(join(repo, 'sum'), ''); mainCheckout(repo);
  const r = spawnSync('bash', ['-e', '-c', block], { cwd: repo, env: { ...process.env, RUNNER_TEMP: repo, EVENT_NAME: 'merge_group', BASE_SHA: 'not-a-commit', SUBMITTED_SHA: 'x', GITHUB_OUTPUT: join(repo, 'out'), GITHUB_STEP_SUMMARY: join(repo, 'sum') }, encoding: 'utf8' });
  assert.notEqual(r.status, 0, 'the row fails when the diff cannot be taken');
  assert.doesNotMatch(readFileSync(join(repo, 'out'), 'utf8'), /^changed=/m, 'and it states no decision');
});
