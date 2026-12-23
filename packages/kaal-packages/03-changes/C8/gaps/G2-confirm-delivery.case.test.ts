/*---
id: TC23
guid: 2befc176-4203-414b-bdf9-6279ed2bcf42
verifies: [a32fc0b2-d585-4155-9628-a8ea5f0b44f2]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { approve, probeNoOverwrite } from '../../../11-requirements/fixtures/destination.ts';
import { exitOf, reportOf } from '../../../11-requirements/fixtures/shares.ts';
import { output } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { released } from '../../../11-requirements/fixtures/release.ts';

// Confirm reads the Pack receipt and the destination only. It never repacks and it needs no local artifact.
function delivered(context, folder, approved = true) {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick(folder);
  const receipt = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, `${folder}-pack.json`);
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  // The release tag stands for the source (REQ34, CHG39): Ship delivers, and Confirm is what this Case is about.
  const release = released(join(work, folder), receipt);
  const destination = join(work, `${folder}-destination`);
  mkdirSync(destination);
  const authorization = join(work, 'authorization.json');
  writeFileSync(authorization, JSON.stringify({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination, distTag: 'next', sourceRevision: release.sourceRevision }));
  const policy = join(work, 'policy.json');
  writeFileSync(policy, JSON.stringify({ destination, mechanism: 'local', release: 'staged', protections: ['no-overwrite'] }));
  const protection = join(work, 'protection.json');
  writeFileSync(protection, JSON.stringify(probeNoOverwrite(destination)));
  const shipped = command('ship', receiptFile, '--destination', destination, '--dist-tag', 'next', '--authorization', authorization, '--policy', policy, '--protection', protection, ...release.args);
  assert.equal(shipped.status, 0, shipped.stderr);
  if (approved) approve(destination);
  rmSync(receipt.tarball);
  const confirm = (where = destination, ...extra) => command('confirm', receiptFile, '--destination', where, '--dist-tag', 'next', ...extra);
  const [artifact] = readdirSync(destination).filter(name => name.endsWith('.tgz'));
  return { work, receipt, destination, artifact, confirm };
}

test('TC23 verifies CHG8/GAP2: Confirm observes the delivery on its own, with no local artifact', context => {
  const { confirm } = delivered(context, 'confirm-delivered');
  const confirmed = confirm();
  assert.equal(confirmed.status, 0, confirmed.stderr);
  assert.match(reportOf(confirmed), /^confirmed/im);
});

test('TC23 verifies CHG8/GAP2: Confirm names a wrong version, a wrong integrity and a wrong dist-tag separately', context => {
  const { destination, artifact, confirm } = delivered(context, 'confirm-discrepancies');
  const path = join(destination, artifact);
  const original = readFileSync(path);

  const bytes = Buffer.from(original);
  bytes[bytes.length - 1] ^= 1;
  writeFileSync(path, bytes);
  const integrity = confirm();
  assert.notEqual(integrity.status, 0);
  assert.match(reportOf(integrity), /integrity/i);
  assert.doesNotMatch(reportOf(integrity), /dist-tag|version/i, 'only the integrity differs');
  writeFileSync(path, original);

  const tags = join(destination, 'dist-tags.json');
  const correctTags = readFileSync(tags);
  writeFileSync(tags, JSON.stringify({ next: '9.9.9' }));
  const tag = confirm();
  assert.notEqual(tag.status, 0);
  assert.match(reportOf(tag), /dist-tag/i);
  assert.doesNotMatch(reportOf(tag), /integrity/i, 'only the dist-tag differs');

  writeFileSync(tags, correctTags);
  renameSync(path, join(destination, 'another-package-9.9.9.tgz'));
  const version = confirm();
  assert.notEqual(version.status, 0);
  assert.match(reportOf(version), /version/i);
  assert.doesNotMatch(reportOf(version), /integrity/i, 'the version is absent, not altered');
});

test('TC23 verifies CHG8/GAP2: an unreachable destination is UNKNOWN, never confirmed', async context => {
  const unknown = await exitOf('UNKNOWN');
  if (unknown === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { work, confirm } = delivered(context, 'confirm-unreachable');
  const unreachable = confirm(join(work, 'no-such-destination'));
  assert.equal(unreachable.status, unknown, 'unobservable state has the status of UNKNOWN in the SHARES contract');
  assert.match(reportOf(unreachable), /\bUNKNOWN\b/);
  assert.doesNotMatch(reportOf(unreachable), /^confirmed/im);
});

test('TC23 verifies CHG8/GAP2: a package still in staging is a publication discrepancy when publication is expected and confirmed when staging is expected', async context => {
  const fail = await exitOf('FAIL');
  if (fail === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { destination, confirm } = delivered(context, 'confirm-staged', false);
  const staged = confirm(destination, '--expect', 'staged');
  assert.equal(staged.status, 0, staged.stderr);
  assert.match(reportOf(staged), /^confirmed.*staged/im, 'staging is confirmed without publication');
  const early = confirm();
  assert.equal(early.status, fail, 'a known staged state when publication is expected is a finding, not unobservable state');
  assert.match(reportOf(early), /publication/i);
  assert.doesNotMatch(reportOf(early), /\bUNKNOWN\b|^confirmed/im);
  assert.deepEqual(readdirSync(destination), ['staging'], 'Confirm publishes and approves nothing');
  approve(destination);
  const published = confirm();
  assert.equal(published.status, 0, published.stderr);
  assert.match(reportOf(published), /^confirmed/im);
});

test('TC23 verifies CHG8/GAP2: staged Confirm reads the staged record of the destination and names a dist-tag or integrity it does not match', async context => {
  const fail = await exitOf('FAIL');
  if (fail === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { destination, confirm } = delivered(context, 'confirm-staged-record', false);
  const record = join(destination, 'staging', 'staged.json');
  const staged = readFileSync(record, 'utf8');
  const other = confirm(destination, '--expect', 'staged').status;
  assert.equal(other, 0, 'the staged record matches the delivery');

  writeFileSync(record, JSON.stringify({ ...JSON.parse(staged), distTag: 'latest' }));
  const tag = confirm(destination, '--expect', 'staged');
  assert.equal(tag.status, fail, 'a destination that staged the package for another dist-tag is a finding');
  assert.match(reportOf(tag), /dist-tag/i);
  assert.doesNotMatch(reportOf(tag), /integrity/i, 'only the dist-tag differs');

  writeFileSync(record, JSON.stringify({ ...JSON.parse(staged), integrity: 'sha512-AAAA' }));
  const integrity = confirm(destination, '--expect', 'staged');
  assert.equal(integrity.status, fail);
  assert.match(reportOf(integrity), /integrity/i);
  assert.doesNotMatch(reportOf(integrity), /dist-tag/i, 'only the integrity differs');

  writeFileSync(record, staged);
  rmSync(record);
  const unreadable = confirm(destination, '--expect', 'staged');
  assert.notEqual(unreadable.status, 0, 'a staged record that cannot be read is never confirmed');
  assert.match(reportOf(unreadable), /\bUNKNOWN\b/);
});

test('TC23 verifies CHG8/GAP2: an unreadable dist-tag record is UNKNOWN while an observed absent or wrong tag and an established discrepancy are FAIL', async context => {
  const fail = await exitOf('FAIL');
  const unknown = await exitOf('UNKNOWN');
  if (fail === undefined || unknown === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { destination, artifact, confirm } = delivered(context, 'confirm-unreadable-tags');
  const tags = join(destination, 'dist-tags.json');
  const correct = readFileSync(tags);

  writeFileSync(tags, '{ not json');
  const unreadable = confirm();
  assert.equal(unreadable.status, unknown, 'a dist-tag record that cannot be read is unavailable evidence');
  assert.match(reportOf(unreadable), /\bUNKNOWN\b/);
  assert.doesNotMatch(reportOf(unreadable), /^confirmed|^unconfirmed/im);

  rmSync(tags);
  assert.equal(confirm().status, unknown, 'a missing dist-tag record is unavailable evidence');

  writeFileSync(tags, JSON.stringify({}));
  const absent = confirm();
  assert.equal(absent.status, fail, 'a readable record without the tag is an observed absent tag');
  assert.match(reportOf(absent), /dist-tag/i);

  const path = join(destination, artifact);
  const original = readFileSync(path);
  const bytes = Buffer.from(original);
  bytes[bytes.length - 1] ^= 1;
  writeFileSync(path, bytes);
  writeFileSync(tags, '{ not json');
  const established = confirm();
  assert.equal(established.status, fail, 'an independently established integrity discrepancy is FAIL even when the tag record is unreadable');
  assert.match(reportOf(established), /integrity/i);
  writeFileSync(path, original);
  writeFileSync(tags, correct);
});
