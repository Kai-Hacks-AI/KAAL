/*---
id: TC29
guid: a1facdd2-f43e-466a-9669-5f0705bd82d8
verifies: [dced9f29-b408-40cf-aeaf-4993e6134d90]
---*/
import assert from 'node:assert/strict';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output, run } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { setup } from '../../../11-requirements/fixtures/source.mjs';
import { exitOf, reportOf } from '../../../11-requirements/fixtures/shares.mjs';

// The repository is a disposable Git repository holding the package folder that Pick selected. The release tag is
// `<name>@<version>` of the Pack receipt. The check reads the receipt and the repository and changes nothing in either.
const git = (cwd, ...args) => {
  const result = run('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', ...args], cwd);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
};

function prepared(context, folder) {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick(folder);
  const receipt = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, `${folder}-pack.json`);
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  const repository = join(work, folder);
  git(repository, 'init', '-q');
  git(repository, 'add', '-A');
  git(repository, 'commit', '-q', '-m', 'the picked source');
  const tag = `${receipt.name}@${receipt.version}`;
  const bind = (where = repository) => command('bind', receiptFile, '--repository', where);
  return { work, receipt, repository, tag, bind };
}

test('TC29 verifies CHG10/GAP2: the tag for the receipt that stands for the picked source is confirmed', async context => {
  const pass = await exitOf('PASS');
  if (pass === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { repository, tag, bind } = prepared(context, 'bind-confirmed');
  git(repository, 'tag', tag);
  const before = git(repository, 'rev-parse', 'HEAD');
  const confirmed = bind();
  assert.equal(confirmed.status, pass, confirmed.stderr);
  assert.match(reportOf(confirmed), /^confirmed/im);
  assert.equal(git(repository, 'rev-parse', 'HEAD'), before, 'the check changes nothing in the repository');
  assert.equal(git(repository, 'tag', '--list'), tag, 'the check creates no tag');
});

test('TC29 verifies CHG10/GAP2: a missing tag and a tag that stands for other content are separate observed discrepancies', async context => {
  const fail = await exitOf('FAIL');
  if (fail === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { repository, tag, bind } = prepared(context, 'bind-discrepancies');

  const missing = bind();
  assert.equal(missing.status, fail, 'a readable repository without the tag is an observed discrepancy');
  assert.match(reportOf(missing), /tag/i);
  assert.doesNotMatch(reportOf(missing), /identity/i, 'the tag is absent, its content is not compared');

  writeFileSync(join(repository, 'index.js'), '#!/usr/bin/env node\nconsole.log("changed after Pick");\n');
  git(repository, 'add', '-A');
  git(repository, 'commit', '-q', '-m', 'content that Pick never selected');
  git(repository, 'tag', tag);
  const other = bind();
  assert.equal(other.status, fail, 'a tag at other content is an observed discrepancy');
  assert.match(reportOf(other), /identity/i);
  assert.doesNotMatch(reportOf(other), /no tag|missing/i, 'the tag exists, its content differs');
});

test('TC29 verifies CHG10/GAP2: a modified or substituted tarball is a tarball integrity discrepancy, kept apart from the source identity', async context => {
  const fail = await exitOf('FAIL');
  const unknown = await exitOf('UNKNOWN');
  if (fail === undefined || unknown === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { receipt, repository, tag, bind } = prepared(context, 'bind-tarball');
  git(repository, 'tag', tag);
  const original = readFileSync(receipt.tarball);

  const modified = Buffer.from(original);
  modified[modified.length - 1] ^= 1;
  writeFileSync(receipt.tarball, modified);
  const changed = bind();
  assert.equal(changed.status, fail, 'a tarball modified after Pack is an observed discrepancy even though the source identity is equal');
  assert.match(reportOf(changed), /integrity/i);
  assert.doesNotMatch(reportOf(changed), /identity|no tag|missing/i, 'the source is intact, only the tarball differs');

  writeFileSync(receipt.tarball, Buffer.from('another tarball entirely'));
  const substituted = bind();
  assert.equal(substituted.status, fail, 'a substituted tarball is an observed discrepancy');
  assert.match(reportOf(substituted), /integrity/i);

  writeFileSync(receipt.tarball, original);
  rmSync(receipt.tarball);
  const absent = bind();
  assert.equal(absent.status, unknown, 'a tarball that cannot be read is unavailable evidence');
  assert.doesNotMatch(reportOf(absent), /^confirmed/im);
  writeFileSync(receipt.tarball, original);
  assert.equal(bind().status, 0, 'the restored tarball and the tag confirm again: no repacking was involved');
});

test('TC29 verifies CHG10/GAP2: a repository that cannot be read is UNKNOWN', async context => {
  const unknown = await exitOf('UNKNOWN');
  if (unknown === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { work, bind } = prepared(context, 'bind-unreadable');
  const unreadable = bind(join(work, 'no-such-repository'));
  assert.equal(unreadable.status, unknown, 'unavailable evidence has the status of UNKNOWN in the SHARES contract');
  assert.match(reportOf(unreadable), /\bUNKNOWN\b/);
  assert.doesNotMatch(reportOf(unreadable), /^confirmed/im);
});
