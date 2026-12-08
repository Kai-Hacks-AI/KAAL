/*---
id: TC28
guid: 8ae19647-d1d2-48d0-ac2b-de9628acdf92
verifies: [3178596c-6cd2-4cd6-b45f-517c799cc804]
---*/
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { setup } from '../../../11-requirements/fixtures/source.mjs';
import { exitOf, reportOf } from '../../../11-requirements/fixtures/shares.mjs';

// A destination observation, as whoever can read the destination states it. Confirm reads the Pack receipt and the
// observations only: it opens no connection to any destination.
const observationOf = (receipt, changes = {}) => ({
  destination: 'registry-one',
  name: receipt.name,
  version: receipt.version,
  state: 'published',
  integrity: receipt.tarballIntegrity,
  channels: { next: receipt.version },
  available: true,
  ...changes,
});

async function observed(context, folder) {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick(folder);
  const receipt = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, `${folder}-pack.json`);
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  let written = 0;
  const observation = changes => {
    const file = join(work, `observation-${written++}.json`);
    writeFileSync(file, typeof changes === 'string' ? changes : JSON.stringify(observationOf(receipt, changes)));
    return file;
  };
  // The consumer policy states which destinations the delivery was meant to reach. Confirm takes them from there.
  const policy = (destinations = ['registry-one']) => {
    const file = join(work, `policy-${written++}.json`);
    writeFileSync(file, JSON.stringify({ destinations }));
    return file;
  };
  const confirm = (...files) => command('confirm', receiptFile, '--policy', policy(), ...files.flatMap(file => ['--observation', file]), '--channel', 'next');
  const confirmFor = (destinations, ...files) => command('confirm', receiptFile, '--policy', policy(destinations), ...files.flatMap(file => ['--observation', file]), '--channel', 'next');
  return { work, receipt, observation, confirm, confirmFor };
}

test('TC28 verifies CHG10/GAP1: Confirm confirms what a destination observation states and contacts no destination', async context => {
  const pass = await exitOf('PASS');
  if (pass === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { observation, confirm } = await observed(context, 'observation-confirmed');
  const confirmed = confirm(observation());
  assert.equal(confirmed.status, pass, confirmed.stderr);
  assert.match(reportOf(confirmed), /^confirmed/im);
  assert.match(reportOf(confirmed), /registry-one/, 'the report names the destination it verified');
});

test('TC28 verifies CHG10/GAP1: Confirm names a wrong integrity, a wrong channel and an absent version separately', async context => {
  const fail = await exitOf('FAIL');
  if (fail === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { receipt, observation, confirm } = await observed(context, 'observation-discrepancies');

  const integrity = confirm(observation({ integrity: 'sha512-AAAA' }));
  assert.equal(integrity.status, fail);
  assert.match(reportOf(integrity), /integrity/i);
  assert.doesNotMatch(reportOf(integrity), /channel|version/i, 'only the integrity differs');

  const channel = confirm(observation({ channels: { next: '9.9.9' } }));
  assert.equal(channel.status, fail);
  assert.match(reportOf(channel), /channel/i);
  assert.doesNotMatch(reportOf(channel), /integrity/i, 'only the channel differs');

  const version = confirm(observation({ version: '9.9.9', channels: { next: '9.9.9' } }));
  assert.equal(version.status, fail);
  assert.match(reportOf(version), /version/i);
  assert.doesNotMatch(reportOf(version), /integrity/i, 'the version differs, not the integrity');

  const absent = confirm(observation({ state: 'absent', integrity: null, channels: {}, available: false }));
  assert.equal(absent.status, fail, 'a destination that holds nothing for the version is an observed discrepancy');
  assert.equal(receipt.name.length > 0, true);
});

test('TC28 verifies CHG10/GAP1: a missing, unreadable, malformed or unknowing observation is UNKNOWN', async context => {
  const unknown = await exitOf('UNKNOWN');
  if (unknown === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { work, observation, confirm } = await observed(context, 'observation-unknown');

  for (const [what, file] of [
    ['a missing observation', join(work, 'no-such-observation.json')],
    ['an unreadable observation', observation('not json')],
    ['a document of another shape', observation(JSON.stringify({ hello: 'world' }))],
    ['another package', observation({ name: 'another-package' })],
    ['an integrity the destination cannot state', observation({ integrity: null })],
    ['an availability the destination cannot state', observation({ available: null })],
  ]) {
    const result = confirm(file);
    assert.equal(result.status, unknown, `${what} is unavailable evidence`);
    assert.doesNotMatch(reportOf(result), /^confirmed/im, `${what} is never confirmed`);
  }
  assert.equal(confirm().status === unknown || confirm().status !== 0, true, 'no observation at all is never a pass');
});

test('TC28 verifies CHG10/GAP1: with several destinations every one is verified on its own and the worst result counts', async context => {
  const [pass, fail, unknown] = await Promise.all([exitOf('PASS'), exitOf('FAIL'), exitOf('UNKNOWN')]);
  if ([pass, fail, unknown].includes(undefined)) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { observation, confirmFor } = await observed(context, 'observation-several');
  const expected = ['registry-one', 'registry-two'];
  const confirm = (...files) => confirmFor(expected, ...files);

  const both = confirm(observation({ destination: 'registry-one' }), observation({ destination: 'registry-two' }));
  assert.equal(both.status, pass, both.stderr);
  assert.match(reportOf(both), /registry-one/);
  assert.match(reportOf(both), /registry-two/);

  const wrongOne = confirm(observation({ destination: 'registry-one' }), observation({ destination: 'registry-two', integrity: 'sha512-AAAA' }));
  assert.equal(wrongOne.status, fail, 'one wrong destination fails the whole confirmation');
  assert.match(reportOf(wrongOne), /registry-two/);
  assert.doesNotMatch(reportOf(wrongOne), /registry-one[^\n]*integrity/i, 'the correct destination is not blamed');

  const unreadOne = confirm(observation({ destination: 'registry-one' }), observation('not json'));
  assert.equal(unreadOne.status, unknown, 'one destination without evidence leaves the confirmation UNKNOWN');
});

test('TC28 verifies CHG10/GAP1: an expected destination without an observation is UNKNOWN and the expectation never comes from the observations', async context => {
  const [pass, unknown] = await Promise.all([exitOf('PASS'), exitOf('UNKNOWN')]);
  if ([pass, unknown].includes(undefined)) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { observation, confirmFor } = await observed(context, 'observation-omitted');
  const expected = ['registry-one', 'registry-two'];

  const omitted = confirmFor(expected, observation({ destination: 'registry-one' }));
  assert.equal(omitted.status, unknown, 'omitting an expected destination cannot turn the confirmation green');
  assert.match(reportOf(omitted), /registry-two/, 'the destination without evidence is named');
  assert.notEqual(omitted.status, pass);

  const stranger = confirmFor(expected, observation({ destination: 'registry-one' }), observation({ destination: 'registry-three' }));
  assert.equal(stranger.status, unknown, 'an observation of a destination the policy does not list does not stand in for an expected one');

  const nothing = confirmFor([], observation({ destination: 'registry-one' }));
  assert.equal(nothing.status, unknown, 'a policy that names no destination establishes nothing to confirm');
  assert.doesNotMatch(reportOf(nothing), /^confirmed/im);
});

test('TC28 verifies CHG10/GAP1: the observation options with no observation at all are UNKNOWN and never the local Confirm', async context => {
  const [pass, unknown] = await Promise.all([exitOf('PASS'), exitOf('UNKNOWN')]);
  if ([pass, unknown].includes(undefined)) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { confirm, confirmFor } = await observed(context, 'observation-none');

  const none = confirm();
  assert.equal(none.status, unknown, 'a policy and a channel with no observation judge every expected destination UNKNOWN');
  assert.match(reportOf(none), /registry-one/, 'the expected destination without evidence is named');
  assert.doesNotMatch(reportOf(none), /^confirmed/im);
  assert.doesNotMatch(none.stderr, /destination|dist-tag/i, 'the local verification was not entered');

  const nobody = confirmFor([]);
  assert.equal(nobody.status, unknown, 'no expected destination and no observation establishes nothing');
  assert.notEqual(nobody.status, pass);
});
