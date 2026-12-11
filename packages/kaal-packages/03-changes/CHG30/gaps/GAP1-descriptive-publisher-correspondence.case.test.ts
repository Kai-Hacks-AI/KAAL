/*---
id: TC74
guid: cdebd57b-2010-4252-83cb-ca9ad8b70e5a
verifies: [3dafdc5f-dbc0-4dbe-8162-117dc732488b]
---*/
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { confirm } from '../../../13-source/skills/kaal-packages/scripts/ship.ts';
import { startRegistry } from '../../../11-requirements/fixtures/npmjs-double.ts';

// One packed tool and one install serve every confirmation of a test; the registry and the authorization are made again for each.
const environments = new WeakMap<object, ReturnType<typeof setup>>();
const environment = (context: any) => environments.get(context) ?? (environments.set(context, setup(context)), environments.get(context)!);

const receipts = new WeakMap<object, any>();
const receiptOf = (context: any) => {
  if (!receipts.has(context)) {
    const { toolTarball, command, pick } = environment(context);
    receipts.set(context, output(command('pack', pick('publisher-correspondence').handoff, '--tool-tarball', toolTarball)));
  }
  return receipts.get(context);
};

const resultOf = (run: { stdout: string }) => JSON.parse(run.stdout.trim().split('\n').pop() ?? '');

// The caller supplies the verifier (Owner, 12-10): HOSTS ships none and PACKAGES knows no Sigstore. A stand-in verifier tests the property:
// the verdict is built from what the injected verifier returns, and with none the result is UNKNOWN. The CLI takes no verifier, so a run with
// one goes through the library entry `confirm(receipt, args, { verifier })`.
const statementOf = (bundle: any) => JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8'));
const verifiers = { verified: (bundle: any) => ({ verified: true, statement: statementOf(bundle) }), refused: () => ({ verified: false }) };

// The first publication made by hand has no Ship receipt, so it is the shortest way to put an authorization in front of Confirm.
async function confirmWith(context: any, declared: Record<string, unknown>, shown: Record<string, unknown>, given?: any, verifier?: keyof typeof verifiers) {
  const { work, command } = environment(context);
  const receipt = given ?? receiptOf(context);
  const receiptFile = join(work, 'pack.json');
  writeFileSync(receiptFile, JSON.stringify(receipt));
  const registry = await startRegistry(work, receipt.tarball, {
    name: receipt.name, distTags: { next: receipt.version },
    versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity, npmUser: { name: 'GitHub Actions' }, ...shown }],
  });
  context.after(() => registry.stop());
  // The authorization declares the user the registry shows, so that the part under test is the publisher and not the user.
  const npmUser = ('npmUser' in shown ? (shown.npmUser as { name?: string } | null)?.name : 'GitHub Actions');
  const authorization = join(work, 'authorization.json');
  writeFileSync(authorization, JSON.stringify({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry.url, distTag: 'next', firstPublication: true, ...(npmUser && { npmUser }), trustedPublisher: declared }));
  const args = ['--registry', registry.url, '--dist-tag', 'next', '--authorization', authorization];
  if (verifier === undefined) return resultOf(command('confirm', receiptFile, ...args));
  return await confirm(receiptFile, args, { verifier: verifiers[verifier] }) as any;
}

// The positive scenario needs the observation BLK1 asks of HOSTS: the registry double serves a provenance that states the repository, the
// workflow and the builder and names a subject digest. The double learns to serve it in the DO (a fixture change, not a requirement change).
const provenance = (subject: string, builder: string | null = 'https://github.com/actions/runner') => ({ provenance: { subject, publisher: { repository: 'Kai-Hacks-AI/KAAL', path: '.github/workflows/kaal-publishing.yml', ref: 'refs/heads/main', builder } } });

const descriptive = { provider: 'github-actions', repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml' };
const registryStates = { trustedPublisher: { id: 'github', oidcConfigId: 'oidc:1' } };

test('TC74 verifies CHG30/GAP1: a descriptive declaration is not a disagreement with the registry\'s identifiers, and what no observation states is UNKNOWN and named', async context => {
  const result = await confirmWith(context, descriptive, registryStates);
  assert.equal(result.outcome, 'UNKNOWN', 'the registry does not state the repository or the workflow');
  assert.match(result.detail.report, /repository/);
  assert.match(result.detail.report, /workflow/);
  assert.doesNotMatch(result.detail.report, /provider/, 'the provider is stated by the registry and agrees');
});

test('TC74 verifies CHG30/GAP1: a part that contradicts is FAIL, and identifiers the authorization declares compare equal', async context => {
  assert.equal((await confirmWith(context, { ...descriptive, provider: 'gitlab-ci' }, registryStates)).outcome, 'FAIL', 'another provider');
  assert.equal((await confirmWith(context, { ...descriptive, id: 'github', oidcConfigId: 'oidc:2' }, registryStates)).outcome, 'FAIL', 'another oidcConfigId');
});

test('TC74 verifies CHG30/GAP1: a complete correspondence passes with a verifier the caller injects, and only when the provenance is bound to the published artifact', async context => {
  const receipt = receiptOf(context);
  assert.equal((await confirmWith(context, descriptive, { ...registryStates, ...provenance(receipt.tarballIntegrity) }, receipt, 'verified')).outcome, 'PASS', 'every declared part is established, authentic and bound to this artifact');
  assert.equal((await confirmWith(context, descriptive, { ...registryStates, ...provenance('sha512-AAAA') }, receipt, 'verified')).outcome, 'FAIL', 'a provenance of another artifact');
});

test('TC74 verifies CHG30/GAP1: authenticity is mandatory for PASS: no verifier is UNKNOWN even when every part agrees, and a verifier that rejects the attestation is FAIL', async context => {
  const receipt = receiptOf(context);
  const shown = { ...registryStates, ...provenance(receipt.tarballIntegrity) };
  assert.equal((await confirmWith(context, descriptive, shown, receipt)).outcome, 'UNKNOWN', 'no verifier: the CLI path');
  assert.equal((await confirmWith(context, descriptive, shown, receipt, 'refused')).outcome, 'FAIL', 'a verifier that rejects the attestation');
});

test('TC74 verifies CHG30/GAP1: provider evidence that contradicts is FAIL, evidence that is missing or unknown to the table is UNKNOWN, and the result lists every part', async context => {
  const receipt = receiptOf(context);
  const contradicting = await confirmWith(context, descriptive, { ...registryStates, npmUser: { name: 'GitLab CI' }, ...provenance(receipt.tarballIntegrity, 'https://gitlab.com/runner') }, receipt, 'verified');
  assert.equal(contradicting.outcome, 'FAIL', 'repository and workflow match, but the observed provider is another one');
  const missing = await confirmWith(context, descriptive, { ...registryStates, npmUser: null, ...provenance(receipt.tarballIntegrity, null) }, receipt, 'verified');
  assert.equal(missing.outcome, 'UNKNOWN', 'repository and workflow match, but no observation establishes a provider');
  const unnamed = await confirmWith(context, { ...descriptive, provider: 'some-other-target' }, { ...registryStates, npmUser: { name: 'Some Other Target' }, ...provenance(receipt.tarballIntegrity, 'https://example.invalid/runner') }, receipt, 'verified');
  assert.equal(unnamed.outcome, 'UNKNOWN', 'observed provider evidence the table does not name is never guessed');
  const parts = (await confirmWith(context, descriptive, { ...registryStates, ...provenance(receipt.tarballIntegrity) }, receipt, 'verified')).detail.publisher;
  for (const part of ['provider', 'repository', 'workflow']) assert.ok(parts.some((entry: any) => entry.part === part && 'declared' in entry && 'observed' in entry && entry.verdict), `the result lists ${part}`);
});

test('TC74 verifies CHG30/GAP1: no trusted-publisher declaration is PASS without authentic provenance bound to the artifact, whatever it names', async context => {
  const receipt = receiptOf(context);
  const declarations: Record<string, Record<string, unknown>> = { 'a provider only': { provider: 'github-actions' }, 'identifiers only': { id: 'github', oidcConfigId: 'oidc:1' }, 'an empty declaration': {}, 'a complete description': descriptive };
  const bound = { ...registryStates, ...provenance(receipt.tarballIntegrity) };
  const evidence: [string, Record<string, unknown>, keyof typeof verifiers | undefined, string][] = [
    ['no provenance stated', registryStates, 'verified', 'UNKNOWN'],
    ['provenance of another artifact', { ...registryStates, ...provenance('sha512-AAAA') }, 'verified', 'FAIL'],
    ['no verifier', bound, undefined, 'UNKNOWN'],
    ['a verifier that rejects', bound, 'refused', 'FAIL'],
  ];
  for (const [what, declared] of Object.entries(declarations)) {
    for (const [why, shown, verifier, expected] of evidence) {
      assert.equal((await confirmWith(context, declared, shown, receipt, verifier)).outcome, expected, `${what}, ${why}`);
    }
  }
  assert.equal((await confirmWith(context, declarations['identifiers only']!, bound, receipt, 'verified')).outcome, 'PASS', 'authentic bound provenance: the one PASS, for a declaration of identifiers only');
});
