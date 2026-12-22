/*---
id: TC22
guid: b7387670-af20-4f96-8866-acfc9b011703
verifies: [9e5a5d5b-9f4c-411a-8318-704a08613552]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { approve, probeNoOverwrite } from '../../../11-requirements/fixtures/destination.ts';
import { exitOf } from '../../../11-requirements/fixtures/shares.ts';
import { output } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { released } from '../../../11-requirements/fixtures/release.ts';

// The Pack receipt is Ship's only input about the artifact. Ship never repacks: the receipt names the tarball Pack verified.
function packed(context, folder) {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick(folder);
  const receipt = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, `${folder}-pack.json`);
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  // The release tag stands for the source (REQ34, CHG39), so the gates below are the ones this Case is about.
  const release = released(join(work, folder), receipt);
  const destination = join(work, `${folder}-destination`);
  mkdirSync(destination);
  const authorize = (changes = {}) => {
    const file = join(work, `authorization-${written++}.json`);
    writeFileSync(file, JSON.stringify({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination, distTag: 'next', sourceRevision: release.sourceRevision, ...changes }));
    return file;
  };
  // The consumer policy names the destination, the local delivery mechanism and the protection it requires. The protection
  // result is established by probing a disposable copy of the destination boundary: a second write to an existing version.
  let written = 0;
  const policy = (changes = {}) => {
    const file = join(work, `policy-${written++}.json`);
    writeFileSync(file, JSON.stringify({ destination, mechanism: 'local', release: 'staged', protections: ['no-overwrite'], ...changes }));
    return file;
  };
  const protection = (changes = {}) => {
    const file = join(work, `protection-${written++}.json`);
    writeFileSync(file, JSON.stringify({ ...probeNoOverwrite(destination), ...changes }));
    return file;
  };
  const ship = (authorization, { policyFile = policy(), protectionFile = protection() } = {}) => command('ship', receiptFile, '--destination', destination, '--dist-tag', 'next',
    ...(authorization ? ['--authorization', authorization] : []), ...(policyFile ? ['--policy', policyFile] : []), ...(protectionFile ? ['--protection', protectionFile] : []), ...release.args);
  return { work, command, receipt, destination, authorize, policy, protection, ship };
}

test('TC22 verifies CHG8/GAP1: Ship refuses without a matching authorization and delivers nothing', async context => {
  const status = { FAIL: await exitOf('FAIL'), UNKNOWN: await exitOf('UNKNOWN'), ERROR: await exitOf('ERROR') };
  const { work, receipt, destination, authorize, policy, protection, ship } = packed(context, 'ship-refused');
  const none = ship();
  assert.notEqual(none.status, 0);
  assert.match(none.stderr, /authorization/i);
  assert.equal(none.status, status.FAIL, 'no authorization is an established negative: FAIL, not an execution error');
  assert.deepEqual(readdirSync(destination), [], 'the destination stays empty without an authorization');

  for (const [what, changes] of [
    ['name', { name: 'another-package' }],
    ['version', { version: '9.9.9' }],
    ['integrity', { integrity: 'sha512-AAAA' }],
    ['destination', { destination: join(work, 'elsewhere') }],
    ['dist-tag', { distTag: 'latest' }],
  ]) {
    const mismatched = ship(authorize(changes));
    assert.notEqual(mismatched.status, 0, `an authorization for another ${what} is refused`);
    assert.equal(mismatched.status, status.FAIL, `a mismatched ${what} is an established negative: FAIL`);
    assert.match(mismatched.stderr, new RegExp(what, 'i'), `the refusal names the ${what}`);
    assert.deepEqual(readdirSync(destination), [], `nothing is delivered for a mismatched ${what}`);
  }

  // FAIL: an established negative. UNKNOWN: evidence that is unavailable. ERROR: the command cannot judge (consumer configuration).
  for (const [what, outcome, options] of [
    ['policy', 'ERROR', { policyFile: null }],
    ['policy', 'FAIL', { policyFile: policy({ destination: join(work, 'elsewhere') }) }],
    ['mechanism', 'ERROR', { policyFile: policy({ mechanism: 'registry' }) }],
    ['release', 'ERROR', { policyFile: policy({ release: undefined }) }],
    ['protection', 'UNKNOWN', { protectionFile: null }],
    ['protection', 'FAIL', { protectionFile: protection({ verified: false }) }],
    ['protection', 'FAIL', { protectionFile: protection({ destination: join(work, 'elsewhere') }) }],
    ['protection', 'FAIL', { protectionFile: protection({ protection: 'another-protection' }) }],
    ['protection', 'FAIL', { protectionFile: protection(probeNoOverwrite(destination, { protectedDestination: false })) }],
  ]) {
    const refused = ship(authorize(), options);
    assert.notEqual(refused.status, 0, `a delivery with a missing or failed ${what} is refused`);
    assert.match(refused.stderr, new RegExp(what, 'i'), `the refusal names the ${what}`);
    assert.equal(refused.status, status[outcome], `the ${what} refusal is ${outcome} in the SHARES contract`);
    assert.deepEqual(readdirSync(destination), [], `nothing is delivered with a missing or failed ${what}`);
  }

  const bytes = readFileSync(receipt.tarball);
  bytes[bytes.length - 1] ^= 1;
  writeFileSync(receipt.tarball, bytes);
  const modified = ship(authorize());
  assert.notEqual(modified.status, 0, 'an artifact modified after Pack is refused even with a matching authorization');
  assert.match(modified.stderr, /integrity/i);
  assert.equal(modified.status, status.FAIL, 'a modified artifact is an established negative: FAIL');
  assert.deepEqual(readdirSync(destination), [], 'a modified artifact is never delivered');
});

test('TC22 verifies CHG8/GAP1: Ship delivers exactly the Pack bytes once as the consumer policy releases them and refuses to overwrite', context => {
  const { receipt, destination, authorize, ship } = packed(context, 'ship-staged');
  const staged = ship(authorize());
  assert.equal(staged.status, 0, staged.stderr);
  assert.deepEqual(readdirSync(destination), ['staging'], 'Ship publishes nothing: no artifact and no dist-tag outside staging');
  const tarballs = readdirSync(join(destination, 'staging')).filter(name => name.endsWith('.tgz'));
  assert.equal(tarballs.length, 1);
  const bytes = readFileSync(join(destination, 'staging', tarballs[0]));
  assert.deepEqual(bytes, readFileSync(receipt.tarball), 'staging holds exactly the Pack bytes');
  const record = JSON.parse(readFileSync(join(destination, 'staging', 'staged.json'), 'utf8'));
  assert.equal(record.version, receipt.version);
  assert.equal(record.distTag, 'next', 'the staged record is bound to the authorized dist-tag');

  const again = ship(authorize());
  assert.notEqual(again.status, 0, 'a second staging of the same version is refused');
  assert.match(again.stderr, /exists|already/i);
  assert.deepEqual(readFileSync(join(destination, 'staging', tarballs[0])), bytes, 'the staged bytes are untouched');

  approve(destination);
  const published = ship(authorize());
  assert.notEqual(published.status, 0, 'a published version is refused too');
  assert.match(published.stderr, /exists|already/i);
});

test('TC22 verifies CHG8/GAP1: a consumer policy that releases immediately makes the package available and tagged at once', context => {
  const { receipt, destination, authorize, policy, ship } = packed(context, 'ship-immediate');
  const delivered = ship(authorize(), { policyFile: policy({ release: 'immediate' }) });
  assert.equal(delivered.status, 0, delivered.stderr);
  const tarballs = readdirSync(destination).filter(name => name.endsWith('.tgz'));
  assert.equal(tarballs.length, 1, 'the package is available without a staging step');
  assert.deepEqual(readFileSync(join(destination, tarballs[0])), readFileSync(receipt.tarball), 'the destination holds exactly the Pack bytes');
  assert.equal(JSON.parse(readFileSync(join(destination, 'dist-tags.json'), 'utf8')).next, receipt.version);
});
