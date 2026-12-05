/*---
id: TC28
guid: 8ae19647-d1d2-48d0-ac2b-de9628acdf92
verifies: [3178596c-6cd2-4cd6-b45f-517c799cc804]
---*/
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output, setup } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { packumentOf, startRegistry } from '../../../11-requirements/fixtures/registry.mjs';
import { exitOf, reportOf } from '../../../11-requirements/fixtures/shares.mjs';

// The registry here is a disposable one that serves a package document and records the methods of the requests it gets.
// Confirm reads the Pack receipt and the registry only.
async function observed(context, folder, packument) {
  const { work, toolTarball, command, pick } = setup(context);
  const picked = pick(folder);
  const receipt = output(command('pack', picked.handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, `${folder}-pack.json`);
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  const registry = await startRegistry(work, packument(receipt));
  context.after(() => registry.stop());
  const confirm = (url = registry.url, tag = 'next') => command('confirm', receiptFile, '--registry', url, '--dist-tag', tag);
  return { receipt, registry, confirm };
}

test('TC28 verifies CHG10/GAP1: Confirm confirms the version a registry serves and only reads', async context => {
  const pass = await exitOf('PASS');
  if (pass === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { registry, confirm } = await observed(context, 'registry-confirmed', receipt => packumentOf(receipt));
  const confirmed = confirm();
  assert.equal(confirmed.status, pass, confirmed.stderr);
  assert.match(reportOf(confirmed), /^confirmed/im);
  assert.deepEqual(registry.methods(), ['GET'], 'Confirm sends only reads to the registry');
});

test('TC28 verifies CHG10/GAP1: Confirm names a wrong integrity, a wrong dist-tag and an absent version separately', async context => {
  const fail = await exitOf('FAIL');
  if (fail === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { receipt, registry, confirm } = await observed(context, 'registry-discrepancies', receipt => packumentOf(receipt));

  registry.serve(packumentOf(receipt, { integrity: 'sha512-AAAA' }));
  const integrity = confirm();
  assert.equal(integrity.status, fail);
  assert.match(reportOf(integrity), /integrity/i);
  assert.doesNotMatch(reportOf(integrity), /dist-tag|version/i, 'only the integrity differs');

  registry.serve(packumentOf(receipt, { tags: { next: '9.9.9' } }));
  const tag = confirm();
  assert.equal(tag.status, fail);
  assert.match(reportOf(tag), /dist-tag/i);
  assert.doesNotMatch(reportOf(tag), /integrity/i, 'only the dist-tag differs');

  registry.serve(packumentOf(receipt, { version: '9.9.9', distTag: 'next' }));
  const version = confirm();
  assert.equal(version.status, fail);
  assert.match(reportOf(version), /version/i);
  assert.doesNotMatch(reportOf(version), /integrity/i, 'the version is absent, not altered');
  assert.deepEqual([...new Set(registry.methods())], ['GET']);
});

test('TC28 verifies CHG10/GAP1: a registry that is unreachable, errs or serves no package document is UNKNOWN', async context => {
  const unknown = await exitOf('UNKNOWN');
  if (unknown === undefined) return context.skip('the SHARES library is unavailable: UNKNOWN');
  const { registry, confirm } = await observed(context, 'registry-unknown', receipt => packumentOf(receipt));

  registry.serve('unavailable');
  const error = confirm();
  assert.equal(error.status, unknown, 'an error response is unavailable evidence');
  assert.doesNotMatch(reportOf(error), /^confirmed/im);

  registry.serve('<html>not a package document</html>');
  const notDocument = confirm();
  assert.equal(notDocument.status, unknown, 'a body that is no package document is unavailable evidence');

  registry.stop();
  const unreachable = confirm();
  assert.equal(unreachable.status, unknown, 'an unreachable registry is unavailable evidence');
  assert.match(reportOf(unreachable), /\bUNKNOWN\b/);
});
