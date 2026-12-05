/*---
id: TC22
guid: b7387670-af20-4f96-8866-acfc9b011703
verifies: [9e5a5d5b-9f4c-411a-8318-704a08613552]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output, setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

// The Pack receipt is Ship's only input about the artifact. Ship never repacks: the receipt names the tarball Pack verified.
function packed(context, folder) {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick(folder);
  const receipt = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, `${folder}-pack.json`);
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  const destination = join(work, `${folder}-destination`);
  mkdirSync(destination);
  const authorize = (changes = {}) => {
    const file = join(work, 'authorization.json');
    writeFileSync(file, JSON.stringify({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination, distTag: 'next', ...changes }));
    return file;
  };
  const ship = (authorization, extra = []) => command('ship', receiptFile, '--destination', destination, '--dist-tag', 'next', ...(authorization ? ['--authorization', authorization] : []), ...extra);
  return { work, command, receipt, destination, authorize, ship };
}

test('TC22 verifies CHG8/GAP1: Ship refuses without a matching authorization and delivers nothing', context => {
  const { work, receipt, destination, authorize, ship } = packed(context, 'ship-refused');
  const none = ship();
  assert.notEqual(none.status, 0);
  assert.match(none.stderr, /authorization/i);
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
    assert.match(mismatched.stderr, new RegExp(what, 'i'), `the refusal names the ${what}`);
    assert.deepEqual(readdirSync(destination), [], `nothing is delivered for a mismatched ${what}`);
  }

  const bytes = readFileSync(receipt.tarball);
  bytes[bytes.length - 1] ^= 1;
  writeFileSync(receipt.tarball, bytes);
  const modified = ship(authorize());
  assert.notEqual(modified.status, 0, 'an artifact modified after Pack is refused even with a matching authorization');
  assert.match(modified.stderr, /integrity/i);
  assert.deepEqual(readdirSync(destination), [], 'a modified artifact is never delivered');
});

test('TC22 verifies CHG8/GAP1: Ship delivers exactly the Pack bytes once and refuses to overwrite an existing version', context => {
  const { receipt, destination, authorize, ship } = packed(context, 'ship-delivered');
  const delivered = ship(authorize());
  assert.equal(delivered.status, 0, delivered.stderr);
  const tarballs = readdirSync(destination).filter(name => name.endsWith('.tgz'));
  assert.equal(tarballs.length, 1);
  const bytes = readFileSync(join(destination, tarballs[0]));
  assert.deepEqual(bytes, readFileSync(receipt.tarball), 'the destination holds exactly the Pack bytes');
  assert.equal(JSON.parse(readFileSync(join(destination, 'dist-tags.json'), 'utf8')).next, receipt.version, 'the dist-tag points at the delivered version');

  const again = ship(authorize());
  assert.notEqual(again.status, 0, 'a second delivery of the same version is refused');
  assert.match(again.stderr, /exists|already/i);
  assert.deepEqual(readFileSync(join(destination, tarballs[0])), bytes, 'the delivered bytes are untouched');
});
