/*---
id: TC23
guid: 2befc176-4203-414b-bdf9-6279ed2bcf42
verifies: [a32fc0b2-d585-4155-9628-a8ea5f0b44f2]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { approve } from '../../../11-requirements/fixtures/destination.mjs';
import { exitOf } from '../../../11-requirements/fixtures/shares.mjs';
import { output, setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

// Confirm reads the Pack receipt and the destination only. It never repacks and it needs no local artifact.
function delivered(context, folder, approved = true) {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick(folder);
  const receipt = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, `${folder}-pack.json`);
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  const destination = join(work, `${folder}-destination`);
  mkdirSync(destination);
  const authorization = join(work, 'authorization.json');
  writeFileSync(authorization, JSON.stringify({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination, distTag: 'next' }));
  const policy = join(work, 'policy.json');
  writeFileSync(policy, JSON.stringify({ destination, mechanism: 'local', release: 'staged', protections: ['no-overwrite'] }));
  const protection = join(work, 'protection.json');
  writeFileSync(protection, JSON.stringify({ destination, protection: 'no-overwrite', verified: true }));
  const shipped = command('ship', receiptFile, '--destination', destination, '--dist-tag', 'next', '--authorization', authorization, '--policy', policy, '--protection', protection);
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
  assert.match(confirmed.stdout, /^confirmed/im);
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
  assert.match(integrity.stdout + integrity.stderr, /integrity/i);
  assert.doesNotMatch(integrity.stdout + integrity.stderr, /dist-tag|version/i, 'only the integrity differs');
  writeFileSync(path, original);

  const tags = join(destination, 'dist-tags.json');
  const correctTags = readFileSync(tags);
  writeFileSync(tags, JSON.stringify({ next: '9.9.9' }));
  const tag = confirm();
  assert.notEqual(tag.status, 0);
  assert.match(tag.stdout + tag.stderr, /dist-tag/i);
  assert.doesNotMatch(tag.stdout + tag.stderr, /integrity/i, 'only the dist-tag differs');

  writeFileSync(tags, correctTags);
  renameSync(path, join(destination, 'another-package-9.9.9.tgz'));
  const version = confirm();
  assert.notEqual(version.status, 0);
  assert.match(version.stdout + version.stderr, /version/i);
  assert.doesNotMatch(version.stdout + version.stderr, /integrity/i, 'the version is absent, not altered');
});

test('TC23 verifies CHG8/GAP2: an unreachable destination is UNKNOWN, never confirmed', async context => {
  const unknown = await exitOf('UNKNOWN');
  if (unknown === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { work, confirm } = delivered(context, 'confirm-unreachable');
  const unreachable = confirm(join(work, 'no-such-destination'));
  assert.equal(unreachable.status, unknown, 'unobservable state has the status of UNKNOWN in the SHARES contract');
  assert.match(unreachable.stdout + unreachable.stderr, /\bUNKNOWN\b/);
  assert.doesNotMatch(unreachable.stdout, /^confirmed/im);
});

test('TC23 verifies CHG8/GAP2: a package still in staging is a publication discrepancy when publication is expected and confirmed when staging is expected', async context => {
  const fail = await exitOf('FAIL');
  if (fail === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { destination, confirm } = delivered(context, 'confirm-staged', false);
  const staged = confirm(destination, '--expect', 'staged');
  assert.equal(staged.status, 0, staged.stderr);
  assert.match(staged.stdout, /^confirmed.*staged/im, 'staging is confirmed without publication');
  const early = confirm();
  assert.equal(early.status, fail, 'a known staged state when publication is expected is a finding, not unobservable state');
  assert.match(early.stdout, /publication/i);
  assert.doesNotMatch(early.stdout, /\bUNKNOWN\b|^confirmed/im);
  assert.deepEqual(readdirSync(destination), ['staging'], 'Confirm publishes and approves nothing');
  approve(destination);
  const published = confirm();
  assert.equal(published.status, 0, published.stderr);
  assert.match(published.stdout, /^confirmed/im);
});
