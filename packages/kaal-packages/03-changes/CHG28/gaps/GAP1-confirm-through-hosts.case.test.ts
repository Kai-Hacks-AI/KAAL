/*---
id: TC68
guid: 35324e9e-51a8-4e77-912c-77d715ded0ec
verifies: [3676fd37-8255-40ae-8fdc-345b916f41e5]
---*/
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { released } from '../../../11-requirements/fixtures/release.ts';
import { ship } from '../../../13-source/skills/kaal-packages/scripts/ship.ts';
import { fakeNpm, startRegistry, type State } from '../../../11-requirements/fixtures/npmjs-double.ts';

// CHG38 (REQ37): a staged release declares the publisher it expects. Every authorization here declares it, so each test still meets the
// gate it is about, and never a refusal for a missing declaration.
const PUBLISHER = { provider: 'github-actions', repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', ref: 'refs/heads/main' };

// The contract belongs to SHARES; without the library this observation is UNKNOWN (skipped), never GREEN.
let shares: any;
try {
  shares = await import('@kaihacksai/kaal-shares');
} catch {
  shares = undefined;
}
const resultOf = (run: { stdout: string }) => JSON.parse(run.stdout.trim().split('\n').pop() ?? '');

async function published(context: any, state: Partial<State> = {}) {
  const { work, toolTarball, command, pick } = setup(context);
  const receipt = output(command('pack', pick('registry-confirm').handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, 'pack.json');
  writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
  const registry = await startRegistry(work, receipt.tarball, {
    name: receipt.name, distTags: { next: receipt.version }, versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity }], ...state,
  });
  context.after(() => registry.stop());
  const confirm = (...extra: string[]) => command('confirm', receiptFile, '--registry', registry.url, '--dist-tag', 'next', ...extra);
  return { work, receipt, receiptFile, registry, confirm, command };
}

test('TC68 verifies CHG28/GAP1: Confirm passes when the registry holds the receipt\'s version, bytes and dist-tag, and only reads', { skip: !shares }, async context => {
  const { registry, confirm } = await published(context);
  const run = confirm();
  const result = resultOf(run);
  assert.deepEqual(shares.problemsOf(result), []);
  assert.equal(run.status, 0, run.stderr || run.stdout);
  assert.ok(registry.requests().every(request => request.startsWith('GET ')), 'Confirm sends no request that changes anything');
  assert.ok(result.detail.report.includes('confirmed'));
});

test('TC68 verifies CHG28/GAP1: a version, bytes or dist-tag that differ are FAIL, and the findings are named', { skip: !shares }, async context => {
  const { receipt, registry, confirm } = await published(context);
  const failing: [string, Partial<State>, RegExp][] = [
    ['absent package', { absent: true }, /absent|does not hold/i],
    ['another version', { versions: [{ version: '9.9.9', integrity: receipt.tarballIntegrity }], distTags: { next: '9.9.9' } }, /version/i],
    ['another integrity', { versions: [{ version: receipt.version, integrity: 'sha512-AAAA' }] }, /integrity/i],
    ['another dist-tag', { distTags: { next: '9.9.9' } }, /dist-tag/i],
  ];
  for (const [what, change, reason] of failing) {
    registry.serve({ name: receipt.name, distTags: { next: receipt.version }, versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity }], ...change });
    const run = confirm();
    assert.equal(resultOf(run).outcome, 'FAIL', what);
    assert.equal(run.status, shares.exitCodeOf(resultOf(run)), what);
    assert.match(resultOf(run).detail.report, reason, what);
  }
});

test('TC68 verifies CHG28/GAP1: a registry that is down is UNKNOWN, and a staged expectation is always UNKNOWN, because the staging queue is not public', { skip: !shares }, async context => {
  const { receipt, registry, confirm } = await published(context);
  registry.serve({ name: receipt.name, down: true, distTags: {}, versions: [] });
  assert.equal(resultOf(confirm()).outcome, 'UNKNOWN');
  registry.serve({ name: receipt.name, distTags: { next: receipt.version }, versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity }] });
  const staged = confirm('--expect', 'staged');
  assert.equal(resultOf(staged).outcome, 'UNKNOWN');
  assert.equal(staged.status, shares.exitCodeOf(resultOf(staged)));
});

// The staged-release lifecycle consumes the Ship receipt: Ship runs under the authorization (npm is a double), and Confirm is given what it wrote.
// The release tag stands for the picked source (REQ34, CHG39), so Ship delivers and Confirm is what this Case is about.
async function shipped(work: string, receipt: any, receiptFile: string, authorization: object) {
  const registry = 'http://127.0.0.1:9';
  const release = released(join(work, 'registry-confirm'), receipt);
  const file = (name: string, value: unknown) => { const path = join(work, name); writeFileSync(path, JSON.stringify(value)); return path; };
  const authorizationFile = file('authorization.json', { name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry, distTag: 'next', trustedPublisher: PUBLISHER, sourceRevision: release.sourceRevision, ...authorization });
  const shipReceipt = join(work, 'receipt.json');
  const outcome = await ship(receiptFile, ['--registry', registry, '--dist-tag', 'next', '--authorization', authorizationFile,
    '--policy', file('policy.json', { destination: registry, mechanism: 'npmjs', release: 'staged', protections: ['trusted-publisher'] }),
    '--protection', file('protection.json', { destination: registry, protection: 'trusted-publisher', verified: true }),
    '--receipt', shipReceipt, ...release.args], { npm: fakeNpm(work).npm });
  assert.equal(outcome.outcome, 'PASS');
  return { authorizationFile, shipReceipt };
}

test('TC68 verifies CHG28/GAP1: the identities the registry shows must agree with the authorization, and presence alone is not agreement', { skip: !shares }, async context => {
  const { work, receipt, receiptFile, registry, command } = await published(context);
  const declared = { npmUser: 'GitHub Actions', trustedPublisher: { ...PUBLISHER, id: 'github', oidcConfigId: 'oidc:1' }, approver: { name: 'owner', email: 'owner@example.com' } };
  const { authorizationFile: authorization, shipReceipt } = await shipped(work, receipt, receiptFile, declared);
  const confirm = (...extra: string[]) => command('confirm', shipReceipt, '--registry', registry.url, '--dist-tag', 'next', ...extra);
  const serve = (shown: Record<string, unknown>) => registry.serve({ name: receipt.name, distTags: { next: receipt.version }, versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity, ...shown, ...(typeof shown.npmUser === 'string' && { npmUser: { name: shown.npmUser } }) }] });
  serve(declared);
  const passed = resultOf(confirm('--authorization', authorization));
  // A declared trusted publisher needs authentic provenance bound to the artifact for PASS (CHG30, REQ29): identifiers that are shown and equal are not enough.
  assert.equal(passed.outcome, 'UNKNOWN', 'every declared identity is shown and equal, but no authentic provenance establishes the publisher');
  assert.equal(passed.detail.receiptKind, 'ship');
  for (const [what, shown, outcome] of [
    ['another trusted publisher', { ...declared, trustedPublisher: { ...PUBLISHER, id: 'github', oidcConfigId: 'oidc:2' } }, 'FAIL'],
    ['another approver', { ...declared, approver: { name: 'someone else', email: 'x@example.com' } }, 'FAIL'],
    ['another npm user', { ...declared, npmUser: 'someone else' }, 'FAIL'],
    ['a declared identity that is not shown', { npmUser: declared.npmUser }, 'UNKNOWN'],
  ] as const) {
    serve(shown);
    const run = confirm('--authorization', authorization);
    assert.equal(resultOf(run).outcome, outcome, what);
    assert.equal(run.status, shares.exitCodeOf(resultOf(run)), what);
  }
  serve(declared);
  const lone = join(work, 'only-versions.json');
  writeFileSync(lone, JSON.stringify({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry.url, distTag: 'next' }));
  assert.equal(resultOf(confirm('--authorization', lone)).outcome, 'FAIL', 'an authorization other than the one the receipt names is a disagreement, whatever it declares');
});

test('TC68 verifies CHG28/GAP1: the lifecycle cannot pass on a Pack receipt alone, and a Ship receipt that records a refusal or another digest is FAIL', { skip: !shares }, async context => {
  const { work, receipt, receiptFile, registry, command } = await published(context);
  const declared = { npmUser: 'GitHub Actions' };
  registry.serve({ name: receipt.name, distTags: { next: receipt.version }, versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity, npmUser: { name: 'GitHub Actions' } }] });
  const { authorizationFile, shipReceipt } = await shipped(work, receipt, receiptFile, declared);
  const confirm = (file: string, ...extra: string[]) => command('confirm', file, '--registry', registry.url, '--dist-tag', 'next', ...extra);
  const packOnly = resultOf(confirm(receiptFile, '--authorization', authorizationFile));
  assert.equal(packOnly.outcome, 'UNKNOWN', 'an authorization with only the Pack receipt: the Ship evidence is missing');
  assert.equal(packOnly.detail.receiptKind, 'pack');
  // A first publication made by hand has no Ship receipt: the authorization declares it, and the declaration is marked, not proof.
  const manualAuthorization = join(work, 'manual-authorization.json');
  // A first publication made by hand has no workflow run to name, so it declares no trusted publisher (REQ37 covers staged releases only).
  const { trustedPublisher: _staged, ...byHand } = JSON.parse(readFileSync(authorizationFile, 'utf8'));
  writeFileSync(manualAuthorization, JSON.stringify({ ...byHand, firstPublication: true }));
  const manual = resultOf(confirm(receiptFile, '--authorization', manualAuthorization));
  assert.equal(manual.outcome, 'PASS', 'the manual path: the declared identity agrees');
  assert.equal(manual.detail.manualPublication, true);
  assert.match(manual.detail.report, /no Ship evidence/);
  assert.equal(resultOf(confirm(receiptFile, '--authorization', authorizationFile)).detail.manualPublication, undefined, 'without the declaration it is not the manual path');
  registry.serve({ name: receipt.name, distTags: { next: receipt.version }, versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity }] });
  assert.equal(resultOf(confirm(receiptFile)).outcome, 'PASS', 'without an authorization the Pack receipt still compares the artifact (a first publication made by hand has no Ship)');
  registry.serve({ name: receipt.name, distTags: { next: receipt.version }, versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity, npmUser: { name: 'GitHub Actions' } }] });
  const written = JSON.parse(readFileSync(shipReceipt, 'utf8'));
  for (const [what, change] of [
    ['npm refused, yet the registry holds the version', { npm: { ...written.npm, outcome: 'FAIL', exitCode: 1, stageId: null } }],
    ['another digest of the tarball than the packed one', { shipIntegrity: 'sha512-AAAA' }],
  ] as const) {
    const file = join(work, 'changed-receipt.json');
    writeFileSync(file, JSON.stringify({ ...written, ...change }));
    assert.equal(resultOf(confirm(file, '--authorization', authorizationFile)).outcome, 'FAIL', what);
  }
});
