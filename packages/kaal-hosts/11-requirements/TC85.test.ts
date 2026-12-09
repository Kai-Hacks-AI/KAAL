/*---
id: TC85
guid: f909ed3d-d633-4ce3-905c-d26b2d2629e9
verifies: [d68e7ee7-b7ef-4345-a7ac-ef50beae971c]
hosts:
  abstraction: os
target: [real]
---*/
// REQ17, through the public library only: git reads against a repository the Case builds in a temporary folder. Reads only; every unavailable answer is UNKNOWN with its reason.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { extractArchive, GitUnavailable, gitExport, gitResolve, gitTagsAt, HostsError, listArchive, makeTempDir, removeTree, runArgv } from '@kaihacksai/kaal-hosts';
import type { RunDetail } from '@kaihacksai/kaal-hosts';

const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const work = (t: TestContext): string => { const r = makeTempDir('hosts-tc85-'); const path = (r.detail as { path: string }).path; t.after(() => removeTree(path)); return path; };
const git = (repo: string, ...args: string[]): string => {
  const r = runArgv('git', ['-C', repo, '-c', 'user.name=T', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', '-c', 'core.autocrlf=false', ...args]);
  const d = r.detail as RunDetail;
  assert.equal(d.status, 0, `git ${args.join(' ')}: ${d.stderr.toString()}`);
  return d.stdout.toString('utf8').trim();
};
const write = (repo: string, path: string, text: string) => { mkdirSync(join(repo, path, '..'), { recursive: true }); writeFileSync(join(repo, path), text); };

// A repository with two commits, a lightweight and an annotated tag on the first, one tag on the second, and uncommitted work.
function repository(t: TestContext) {
  const repo = join(work(t), 'repo');
  mkdirSync(repo);
  git(repo, 'init', '-q', '-b', 'main');
  write(repo, 'a.txt', 'first'); write(repo, 'src/b.txt', 'bee'); write(repo, 'secret/skip.txt', 'skip'); write(repo, '.gitattributes', 'secret export-ignore\n');
  git(repo, 'add', '-A'); git(repo, 'commit', '-q', '-m', 'one');
  const first = git(repo, 'rev-parse', 'HEAD');
  git(repo, 'tag', 'v1-light'); git(repo, 'tag', '-a', 'v1-annotated', '-m', 'annotated');
  write(repo, 'a.txt', 'second');
  git(repo, 'add', '-A'); git(repo, 'commit', '-q', '-m', 'two');
  const second = git(repo, 'rev-parse', 'HEAD');
  git(repo, 'tag', 'v2');
  write(repo, 'a.txt', 'UNCOMMITTED'); write(repo, 'untracked.txt', 'untracked');
  return { repo, first, second, out: work(t) };
}
const tagsOf = (repo: string) => git(repo, 'tag', '--list');

test('TC85 verifies REQ17: gitResolve names the commit of a branch, a tag, a short hash and HEAD', (t) => {
  const { repo, first, second } = repository(t);
  const commit = (rev: string) => (gitResolve(repo, rev).detail as { commit: string }).commit;
  assert.equal(commit('HEAD'), second);
  assert.equal(commit('main'), second);
  assert.equal(commit('v2'), second);
  assert.equal(commit('v1-light'), first);
  assert.equal(commit('v1-annotated'), first, 'an annotated tag names the commit it points at, not the tag object');
  assert.equal(commit(first.slice(0, 10)), first);
  assert.equal(gitResolve(repo, 'HEAD').outcome, 'PASS');
});

test('TC85 verifies REQ17: gitTagsAt lists lightweight and annotated tags, sorted, and an untagged commit has an empty list', (t) => {
  const { repo, first, second } = repository(t);
  const before = tagsOf(repo);
  assert.deepEqual(gitTagsAt(repo, first).detail, { commit: first, tags: ['v1-annotated', 'v1-light'] });
  assert.deepEqual(gitTagsAt(repo, 'main').detail, { commit: second, tags: ['v2'] });
  write(repo, 'c.txt', 'three'); git(repo, 'add', '-A'); git(repo, 'commit', '-q', '-m', 'three');
  const none = gitTagsAt(repo, 'HEAD');
  assert.equal(none.outcome, 'PASS');
  assert.deepEqual((none.detail as { tags: string[] }).tags, []);
  assert.equal(tagsOf(repo), before, 'no tag was created, moved or removed');
});

test('TC85 verifies REQ17: gitExport writes the committed tree of a revision, not the working tree, and honours export-ignore and a prefix', (t) => {
  const { repo, first, out } = repository(t);
  const statusBefore = git(repo, 'status', '--porcelain');
  const file = join(out, 'first.tgz');
  const r = gitExport(repo, 'v1-light', file, { prefix: 'package/' });
  assert.equal(r.outcome, 'PASS', JSON.stringify(r));
  assert.equal((r.detail as { commit: string }).commit, first);
  const listed = (listArchive(file).detail as { entries: { path: string; kind: string }[] }).entries.filter((e) => e.kind === 'file').map((e) => e.path).sort();
  assert.deepEqual(listed, ['package/.gitattributes', 'package/a.txt', 'package/src/b.txt']);
  const into = join(out, 'into'); mkdirSync(into);
  assert.equal(extractArchive(file, into).outcome, 'PASS');
  assert.equal(readFileSync(join(into, 'package', 'a.txt'), 'utf8'), 'first', 'the content of the revision, not the later commit or the uncommitted edit');
  assert.equal(existsSync(join(into, 'package', 'untracked.txt')), false);
  assert.equal(readFileSync(join(repo, 'a.txt'), 'utf8'), 'UNCOMMITTED', 'the working tree is untouched');
  assert.equal(git(repo, 'status', '--porcelain'), statusBefore);
});

test('TC85 verifies REQ17: gitExport does not replace a file, and needs the folder to exist', (t) => {
  const { repo, out } = repository(t);
  writeFileSync(join(out, 'there.tgz'), 'keep');
  const exists = gitExport(repo, 'HEAD', join(out, 'there.tgz'));
  assert.deepEqual([exists.outcome, ...codes(exists)], ['FAIL', 'file-exists']);
  assert.equal(readFileSync(join(out, 'there.tgz'), 'utf8'), 'keep');
  const absent = gitExport(repo, 'HEAD', join(out, 'no-folder', 'x.tgz'));
  assert.deepEqual([absent.outcome, ...codes(absent)], ['FAIL', 'folder-absent']);
});

test('TC85 verifies REQ17: a missing repository, a folder that is not a repository, an unknown revision and a missing git are each UNKNOWN with their reason, and an export leaves no file', (t) => {
  const { repo, out } = repository(t);
  const plain = join(out, 'plain'); mkdirSync(plain);
  const cases: [string, () => ReturnType<typeof gitResolve>, string][] = [
    ['a missing folder', () => gitResolve(join(out, 'nope'), 'HEAD'), 'repository-unavailable'],
    ['a folder that is not a repository', () => gitResolve(plain, 'HEAD'), 'repository-unavailable'],
    ['an unknown revision', () => gitResolve(repo, 'no-such-revision'), 'revision-unknown'],
    ['an unknown revision for tags', () => gitTagsAt(repo, 'no-such-revision'), 'revision-unknown'],
    ['a missing git program', () => gitResolve(repo, 'HEAD', { git: 'hosts-no-such-git-4f7a2c' }), 'git-not-found'],
    ['a missing git program for tags', () => gitTagsAt(repo, 'HEAD', { git: 'hosts-no-such-git-4f7a2c' }), 'git-not-found'],
  ];
  for (const [name, run, reason] of cases) {
    const r = run();
    assert.equal(r.outcome, 'UNKNOWN', `${name}: ${JSON.stringify(r)}`);
    assert.deepEqual(codes(r), [reason], name);
    assert.ok(r.detail instanceof GitUnavailable && r.detail.reason === reason, name);
  }
  for (const [name, args] of [['unknown revision', [repo, 'no-such-revision']], ['not a repository', [plain, 'HEAD']]] as const) {
    const file = join(out, `${name.replace(' ', '-')}.tgz`);
    const r = gitExport(args[0], args[1], file);
    assert.equal(r.outcome, 'UNKNOWN', name);
    assert.equal(existsSync(file), false, `${name}: no file is left behind`);
  }
});

test('TC85 verifies REQ17: an invalid invocation, including a revision git could take for an option, is a USAGE error', (t) => {
  const { repo, out } = repository(t);
  for (const run of [() => gitResolve('', 'HEAD'), () => gitResolve(repo, ''), () => gitResolve(repo, '--help'), () => gitTagsAt(repo, '-x'), () => gitExport(repo, '--output=x', join(out, 'x.tgz')), () => gitExport(repo, 'HEAD', '')]) {
    assert.throws(run, (e) => e instanceof HostsError && e.code === 'USAGE');
  }
});
