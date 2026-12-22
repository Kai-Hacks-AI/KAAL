/*---
id: TC85
guid: 597e4201-e042-47c2-a052-51726c56ce96
verifies: [37b6fc61-dafd-425e-80d2-4e3c822bece1]
---*/
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { fakeNpm } from '../../../11-requirements/fixtures/npmjs-double.ts';
import { ship } from '../../../13-source/skills/kaal-packages/scripts/ship.ts';

// CHG38 (REQ37): a staged release declares the publisher it expects. Every authorization here declares it, so each test still meets the
// gate it is about, and never a refusal for a missing declaration.
const PUBLISHER = { provider: 'github-actions', repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', ref: 'refs/heads/main' };

const git = (cwd: string, ...args: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd, encoding: 'utf8' }).trim();

// Ship with every other gate satisfied (as TC69), so only the release tag decides. The repository is a throwaway git repository.
function packed(context: any) {
  const { work, toolTarball, command, pick } = setup(context);
  const receipt = output(command('pack', pick('release-tag').handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, 'pack.json');
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  const registry = 'http://127.0.0.1:9';
  const file = (name: string, value: unknown) => { const path = join(work, name); writeFileSync(path, JSON.stringify(value)); return path; };
  const repository = join(work, 'repository');
  mkdirSync(repository);
  git(repository, 'init', '-q');
  writeFileSync(join(repository, 'a.txt'), 'a');
  git(repository, 'add', '.');
  git(repository, 'commit', '-q', '-m', 'one');
  const first = git(repository, 'rev-parse', 'HEAD');
  writeFileSync(join(repository, 'b.txt'), 'b');
  git(repository, 'add', '.');
  git(repository, 'commit', '-q', '-m', 'two');
  const second = git(repository, 'rev-parse', 'HEAD');
  const tag = `${receipt.name}@${receipt.version}`;
  const args = (changes: { authorization?: object; repository?: string | null } = {}) => [
    '--registry', registry, '--dist-tag', 'next',
    '--authorization', file('authorization.json', { name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry, distTag: 'next', sourceRevision: first, trustedPublisher: PUBLISHER, ...changes.authorization }),
    '--policy', file('policy.json', { destination: registry, mechanism: 'npmjs', release: 'staged', protections: ['trusted-publisher'] }),
    '--protection', file('protection.json', { destination: registry, protection: 'trusted-publisher', verified: true }),
    ...(changes.repository === null ? [] : ['--repository', changes.repository ?? repository, '--remote', changes.repository ?? repository]),
  ];
  return { work, receiptFile, repository, first, second, tag, args };
}

test('GAP1: Ship refuses without a repository to read the release tag from, before npm is asked', async context => {
  const { work, receiptFile, args } = packed(context);
  const npm = fakeNpm(work);
  const outcome = await ship(receiptFile, args({ repository: null }), { npm: npm.npm }).then(result => result.outcome, () => 'ERROR');
  assert.ok(['FAIL', 'UNKNOWN'].includes(outcome), 'a delivery without a release tag to read is not delivered: ' + outcome);
  assert.deepEqual(npm.calls(), [], 'npm was never asked');
});

test('GAP1: a missing tag is a FAIL and npm is never asked', async context => {
  const { work, receiptFile, args } = packed(context);
  const npm = fakeNpm(work);
  assert.equal((await ship(receiptFile, args(), { npm: npm.npm }).then(result => result.outcome, () => 'ERROR')), 'FAIL');
  assert.deepEqual(npm.calls(), [], 'npm was never asked');
});

test('GAP1: a tag that resolves to another commit than the authorization names is a FAIL', async context => {
  const { work, receiptFile, repository, second, tag, args } = packed(context);
  git(repository, 'tag', tag, second);
  const npm = fakeNpm(work);
  assert.equal((await ship(receiptFile, args(), { npm: npm.npm }).then(result => result.outcome, () => 'ERROR')), 'FAIL');
  assert.deepEqual(npm.calls(), [], 'npm was never asked');
});

test('GAP1: an authorization that does not name the source commit is a FAIL', async context => {
  const { work, receiptFile, repository, first, tag, args } = packed(context);
  git(repository, 'tag', tag, first);
  const npm = fakeNpm(work);
  assert.equal((await ship(receiptFile, args({ authorization: { sourceRevision: undefined } }), { npm: npm.npm }).then(result => result.outcome, () => 'ERROR')), 'FAIL');
  assert.deepEqual(npm.calls(), [], 'npm was never asked');
});
