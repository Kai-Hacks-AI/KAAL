/*---
id: TC92
guid: ae71dacf-abeb-4fc4-a119-e617bda1d265
verifies: [8e6d782c-a942-4dbb-b0a7-b903d12c89de]
---*/
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from './fixtures/source.ts';

// The command form approved on the CHG35 amendment: `verify package tag`, the family CHG29 names for checks apart from delivery.
const FORM = ['verify', 'package', 'tag'];
const NAME = '@example/release-tag@0.0.1';

const git = (cwd: string, ...args: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'tag.gpgSign=false', ...args], { cwd, encoding: 'utf8' }).trim();
const lastLine = (text: string) => text.trim().split('\n').pop() ?? '';
let shares: any;
try {
  shares = await import('@kaihacksai/kaal-shares');
} catch {
  shares = undefined;
}

function repositories(context: any) {
  const root = mkdtempSync(join(tmpdir(), 'kaal-tag-'));
  context.after(() => rmSync(root, { recursive: true, force: true }));
  const origin = join(root, 'origin');
  mkdirSync(origin);
  git(origin, 'init', '-q');
  writeFileSync(join(origin, 'a.txt'), 'a');
  git(origin, 'add', '.');
  git(origin, 'commit', '-q', '-m', 'one');
  const first = git(origin, 'rev-parse', 'HEAD');
  writeFileSync(join(origin, 'b.txt'), 'b');
  git(origin, 'add', '.');
  git(origin, 'commit', '-q', '-m', 'two');
  const second = git(origin, 'rev-parse', 'HEAD');
  return { root, origin, first, second };
}

const verify = (command: (...args: string[]) => any, repository: string, commit: string, ...more: string[]) => {
  const run = command(...FORM, repository, NAME, '--commit', commit, ...more);
  let result: any;
  try { result = JSON.parse(lastLine(run.stdout)); } catch { result = undefined; }
  return { run, result };
};

test('REQ36: a lightweight tag at M is PASS', context => {
  const { command } = setup(context);
  const { origin, first } = repositories(context);
  git(origin, 'tag', NAME, first);
  assert.equal(verify(command, origin, first, '--remote', origin).run.status, 0);
});

test('REQ36: an annotated tag at M is PASS, the tag object resolves to its commit', context => {
  const { command } = setup(context);
  const { origin, first } = repositories(context);
  git(origin, 'tag', '-a', NAME, first, '-m', 'release');
  assert.equal(verify(command, origin, first, '--remote', origin).run.status, 0);
});

test('REQ36: a missing tag in the authoritative repository is FAIL, and the check creates no tag', context => {
  const { command } = setup(context);
  const { origin, first } = repositories(context);
  assert.equal(verify(command, origin, first, '--remote', origin).run.status, 1);
  assert.equal(git(origin, 'tag', '-l'), '', 'verification never creates the tag');
});

test('REQ36: a tag at another commit is FAIL and the diagnostics name the expected and the observed commit, lightweight and annotated', context => {
  const { command } = setup(context);
  const { origin, first, second } = repositories(context);
  git(origin, 'tag', NAME, second);
  const light = verify(command, origin, first, '--remote', origin);
  assert.equal(light.run.status, 1);
  assert.ok(light.run.stdout.includes(first) && light.run.stdout.includes(second), 'expected and observed commit are in the result');
  git(origin, 'tag', '-d', NAME);
  git(origin, 'tag', '-a', NAME, second, '-m', 'release');
  const annotated = verify(command, origin, first, '--remote', origin);
  assert.equal(annotated.run.status, 1);
  assert.ok(annotated.run.stdout.includes(second), 'the annotated tag is peeled to its commit');
});

test('REQ36: an incomplete clone whose remote configuration was removed is UNKNOWN, never PASS and never FAIL', context => {
  const { command } = setup(context);
  const { root, origin, first } = repositories(context);
  const clone = join(root, 'clone');
  git(root, 'clone', '-q', origin, clone);
  git(clone, 'remote', 'remove', 'origin');
  assert.equal(verify(command, clone, first).run.status, 2, 'the tag is absent locally: not a FAIL');
  git(clone, 'tag', NAME, first);
  assert.equal(verify(command, clone, first).run.status, 2, 'the tag is present locally at M: not a PASS, nothing declares this clone authoritative');
});

test('REQ36: a repository with no repository of record named is UNKNOWN even when it has the tag at M', context => {
  const { command } = setup(context);
  const { origin, first } = repositories(context);
  git(origin, 'tag', NAME, first);
  assert.equal(verify(command, origin, first).run.status, 2, 'the absence of a remote establishes no authority');
});

test('REQ36: a remote that cannot be read is UNKNOWN', context => {
  const { command } = setup(context);
  const { root, origin, first } = repositories(context);
  const clone = join(root, 'clone');
  git(root, 'clone', '-q', origin, clone);
  git(clone, 'tag', NAME, first);
  assert.equal(verify(command, clone, first, '--remote', join(root, 'gone')).run.status, 2);
});

test('REQ36: a clone that lacks the tag is PASS when its remote is read and has the tag at M', context => {
  const { command } = setup(context);
  const { root, origin, first } = repositories(context);
  const clone = join(root, 'clone');
  git(root, 'clone', '-q', origin, clone);
  git(origin, 'tag', NAME, first);
  assert.equal(git(clone, 'tag', '-l'), '', 'the clone has not fetched the tag');
  assert.equal(verify(command, clone, first, '--remote', origin).run.status, 0);
});

test('REQ36: a repository that cannot be read is UNKNOWN', context => {
  const { command } = setup(context);
  const { root, first } = repositories(context);
  assert.equal(verify(command, join(root, 'nothing-here'), first, '--remote', join(root, 'nothing-here')).run.status, 2);
});

test('REQ36: it takes no authorization: verifying correspondence authorizes nothing', context => {
  const { command } = setup(context);
  const { origin, first } = repositories(context);
  git(origin, 'tag', NAME, first);
  const authorization = join(origin, 'authorization.json');
  writeFileSync(authorization, '{}');
  assert.equal(verify(command, origin, first, '--remote', origin).run.status, 0, 'without an authorization the correspondence is PASS');
  assert.equal(verify(command, origin, first, '--remote', origin, '--authorization', authorization).run.status, 3, 'an authorization is not an input of this check');
});

test('REQ36: the result speaks the SHARES command contract', { skip: !shares }, context => {
  const { command } = setup(context);
  const { origin, first, second } = repositories(context);
  git(origin, 'tag', NAME, second);
  const exits: number[] = [];
  for (const { run, result } of [verify(command, origin, first, '--remote', origin), verify(command, origin, second, '--remote', origin)]) {
    exits.push(run.status);
    assert.ok(result, 'a result line is printed');
    assert.deepEqual(shares.problemsOf(result), [], 'it conforms to the SHARES result');
  }
  assert.deepEqual(exits, [1, 0], 'FAIL is exit 1 and PASS is exit 0');
});
