/*---
id: TC5
guid: 316eb81b-56b3-40da-aab3-aca77b19c1ef
verifies: [ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { approve, probeNoOverwrite } from './fixtures/destination.ts';
import { reportOf } from './fixtures/shares.ts';
import { output } from './fixtures/pick-pack.ts';
import { setup } from './fixtures/source.ts';
import { released } from './fixtures/release.ts';

test('TC5 verifies REQ5: Confirm reports confirmed for the matching delivery and names a missing version, a wrong integrity and a wrong channel', context => {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick('confirm-delivery');
  const receipt = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, 'pack.json');
  writeFileSync(receiptFile, JSON.stringify(receipt));
  // The release tag stands for the source (REQ34), so Ship delivers and Confirm is what this Case is about.
  const release = released(join(work, 'confirm-delivery'), receipt);
  const destination = join(work, 'destination');
  mkdirSync(destination);
  const record = (name, content) => {
    const file = join(work, `${name}.json`);
    writeFileSync(file, JSON.stringify(content));
    return file;
  };
  const shipped = command('ship', receiptFile, '--destination', destination, '--dist-tag', 'next',
    '--authorization', record('authorization', { name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination, distTag: 'next', sourceRevision: release.sourceRevision }),
    '--policy', record('policy', { destination, mechanism: 'local', release: 'staged', protections: ['no-overwrite'] }),
    '--protection', record('protection', probeNoOverwrite(destination)), ...release.args);
  assert.equal(shipped.status, 0, shipped.stderr);
  approve(destination);
  const confirm = tag => command('confirm', receiptFile, '--destination', destination, '--dist-tag', tag);

  const confirmed = confirm('next');
  assert.equal(confirmed.status, 0, confirmed.stderr);
  assert.match(reportOf(confirmed), /^confirmed/im);

  const wrongChannel = confirm('latest');
  assert.notEqual(wrongChannel.status, 0);
  assert.match(reportOf(wrongChannel), /dist-tag/i);

  const [artifact] = readdirSync(destination).filter(name => name.endsWith('.tgz'));
  const original = readFileSync(join(destination, artifact));
  const changed = Buffer.from(original);
  changed[changed.length - 1] ^= 1;
  writeFileSync(join(destination, artifact), changed);
  const wrongIntegrity = confirm('next');
  assert.notEqual(wrongIntegrity.status, 0);
  assert.match(reportOf(wrongIntegrity), /integrity/i);

  writeFileSync(join(destination, artifact), original);
  rmSync(join(destination, artifact));
  const missing = confirm('next');
  assert.notEqual(missing.status, 0);
  assert.match(reportOf(missing), /version/i);
});
