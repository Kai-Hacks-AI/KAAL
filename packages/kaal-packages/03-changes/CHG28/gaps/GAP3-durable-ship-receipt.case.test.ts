/*---
id: TC70
guid: ccfdf98d-9d7f-44f4-91bd-34c12f5069d7
verifies: [7f7bb79e-23a3-4600-a9ca-31758fe93e84]
---*/
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { test } from 'node:test';
import { output } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { released } from '../../../11-requirements/fixtures/release.ts';
import { ship } from '../../../13-source/skills/kaal-packages/scripts/ship.ts';
import { fakeNpm, startRegistry } from '../../../11-requirements/fixtures/npmjs-double.ts';

// CHG38 (REQ37): a staged release declares the publisher it expects. Every authorization here declares it, so each test still meets the
// gate it is about, and never a refusal for a missing declaration.
const PUBLISHER = { provider: 'github-actions', repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', ref: 'refs/heads/main' };

function packed(context: any, declared: object) {
  const { work, toolTarball, command, pick } = setup(context);
  const receipt = output(command('pack', pick('registry-receipt').handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, 'pack.json');
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  // The authorization names the real source commit, which the release tag stands for (REQ34, CHG39), so Ship delivers.
  const release = released(join(work, 'registry-receipt'), receipt);
  const registry = 'http://127.0.0.1:9';
  const file = (name: string, value: unknown) => { const path = join(work, name); writeFileSync(path, JSON.stringify(value)); return path; };
  const authorizationFile = file('authorization.json', { name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry, distTag: 'next', trustedPublisher: PUBLISHER, sourceRevision: release.sourceRevision, ...declared });
  const args = (policy: object = {}) => ['--registry', registry, '--dist-tag', 'next', '--authorization', authorizationFile,
    '--policy', file('policy.json', { destination: registry, mechanism: 'npmjs', release: 'staged', protections: ['trusted-publisher'], ...policy }),
    '--protection', file('protection.json', { destination: registry, protection: 'trusted-publisher', verified: true }),
    '--receipt', join(work, 'receipt.json'), ...release.args];
  return { work, receipt, authorizationFile, args, shipReceipt: join(work, 'receipt.json'), sourceRevision: release.sourceRevision };
}

test('TC70 verifies CHG28/GAP3: the receipt names the artifact, the authorization and its declarations as given, and what npm answered', async context => {
  const { work, receipt, authorizationFile, args, shipReceipt, sourceRevision } = packed(context, { firstPublication: true });
  assert.equal((await ship(join(work, 'pack.json'), args(), { npm: fakeNpm(work).npm })).outcome, 'PASS');
  const written = JSON.parse(readFileSync(shipReceipt, 'utf8'));
  assert.equal(written.name, receipt.name);
  assert.equal(written.version, receipt.version);
  assert.equal(written.tarballIntegrity, receipt.tarballIntegrity);
  assert.deepEqual(written.identity, receipt.identity);
  assert.equal(written.distTag, 'next');
  assert.equal(written.registry, 'http://127.0.0.1:9');
  assert.equal(written.tarball, basename(receipt.tarball), 'the file name, no folder');
  assert.equal(written.authorization.digest, `sha512-${createHash('sha512').update(readFileSync(authorizationFile)).digest('base64')}`);
  assert.equal(written.authorization.firstPublication, true, 'declared, copied as given');
  assert.equal(written.authorization.sourceRevision, sourceRevision);
  assert.equal(written.npm.outcome, 'PASS');
  assert.equal(written.shipIntegrity, receipt.tarballIntegrity, 'Ship\'s own digest of the tarball, because npm masks the integrity in its log');
  assert.deepEqual(Object.keys(written.npm).sort(), ['exitCode', 'npmVersion', 'outcome', 'stageId', 'stderr', 'stdout', 'tag'], 'the whole answer HOSTS gave');
  assert.equal(written.npm.tag, 'next');
  assert.ok(!JSON.stringify(written).match(/\d{4}-\d{2}-\d{2}T/), 'no clock');
});

test('TC70 verifies CHG28/GAP3: an absent firstPublication is recorded false, never inferred', async context => {
  const { work, args, shipReceipt } = packed(context, {});
  assert.equal((await ship(join(work, 'pack.json'), args(), { npm: fakeNpm(work).npm })).outcome, 'PASS');
  assert.equal(JSON.parse(readFileSync(shipReceipt, 'utf8')).authorization.firstPublication, false);
});

test('TC70 verifies CHG28/GAP3: a delivery that a gate refused before npm was asked writes no receipt, and an existing receipt is never overwritten', async context => {
  const { work, args, shipReceipt } = packed(context, {});
  const refused = await ship(join(work, 'pack.json'), args({ release: 'immediate' }), { npm: fakeNpm(work).npm }).then(() => 'returned', () => 'refused');
  assert.equal(refused, 'refused');
  assert.equal(existsSync(shipReceipt), false, 'nothing is left for a delivery that did not happen');
  assert.equal((await ship(join(work, 'pack.json'), args(), { npm: fakeNpm(work).npm })).outcome, 'PASS');
  const before = readFileSync(shipReceipt, 'utf8');
  await assert.rejects(ship(join(work, 'pack.json'), args(), { npm: fakeNpm(work).npm }), /receipt/i);
  assert.equal(readFileSync(shipReceipt, 'utf8'), before);
});

test('TC70 verifies CHG28/GAP3: npm\'s answer is preserved as soon as it answers, a refusal included, with the raw output', async context => {
  const { work, args, shipReceipt } = packed(context, {});
  const outcome = await ship(join(work, 'pack.json'), args(), { npm: fakeNpm(work, { exit: 1, stdout: 'staged with id 00000000-0000-4000-8000-000000000000', stderr: 'E403 forbidden' }).npm });
  assert.equal(outcome.outcome, 'FAIL');
  assert.equal(existsSync(shipReceipt), true, 'the answer of a refusal is evidence, written before anything else');
  const written = JSON.parse(readFileSync(shipReceipt, 'utf8'));
  assert.equal(written.npm.exitCode, 1);
  assert.match(written.npm.stderr, /E403/);
  assert.match(written.npm.stdout, /staged with id/);
  assert.equal(typeof written.shipIntegrity, 'string');
});

test('TC70 verifies CHG28/GAP3: the receipt stands when Confirm fails or is UNKNOWN, and the Confirm result traces the receipt and the authorization', async context => {
  const { work, receipt, authorizationFile, args, shipReceipt } = packed(context, { firstPublication: false });
  assert.equal((await ship(join(work, 'pack.json'), args(), { npm: fakeNpm(work).npm })).outcome, 'PASS');
  const before = readFileSync(shipReceipt, 'utf8');
  const digestOf = (file: string) => `sha512-${createHash("sha512").update(readFileSync(file)).digest("base64")}`;
  const { command } = setup(context);
  // The registry holds another version than the receipt: Confirm is FAIL. Then it does not answer: UNKNOWN.
  for (const [what, state] of [['FAIL', { name: receipt.name, distTags: { next: '9.9.9' }, versions: [{ version: '9.9.9', integrity: 'sha512-AAAA' }] }], ['UNKNOWN', { name: receipt.name, down: true, distTags: {}, versions: [] }]] as const) {
    const registry = await startRegistry(work, receipt.tarball, state);
    context.after(() => registry.stop());
    const run = command('confirm', shipReceipt, '--registry', registry.url, '--dist-tag', 'next', '--authorization', authorizationFile);
    const result = JSON.parse(run.stdout.trim().split('\n').pop() ?? '');
    assert.equal(result.outcome, what);
    assert.equal(result.detail.trace.receiptDigest, digestOf(shipReceipt), 'the confirmation names the receipt it judged');
    assert.equal(result.detail.trace.authorizationDigest, digestOf(authorizationFile));
    assert.equal(readFileSync(shipReceipt, 'utf8'), before, 'Confirm never changes the receipt');
    registry.stop();
  }
  assert.equal(JSON.parse(before).authorization.digest, digestOf(authorizationFile), 'the receipt names the authorization it ran under');
});
