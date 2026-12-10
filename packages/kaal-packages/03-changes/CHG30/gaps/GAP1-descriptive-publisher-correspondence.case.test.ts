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
import { startRegistry } from '../../CHG28/gaps/double.ts';

const resultOf = (run: { stdout: string }) => JSON.parse(run.stdout.trim().split('\n').pop() ?? '');

// The first publication made by hand has no Ship receipt, so it is the shortest way to put an authorization in front of Confirm.
async function confirmWith(context: any, declared: Record<string, unknown>, shown: Record<string, unknown>, given?: any) {
  const { work, toolTarball, command, pick } = setup(context);
  const receipt = given ?? output(command('pack', pick('publisher-correspondence').handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, 'pack.json');
  writeFileSync(receiptFile, JSON.stringify(receipt));
  const registry = await startRegistry(work, receipt.tarball, {
    name: receipt.name, distTags: { next: receipt.version },
    versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity, npmUser: { name: 'GitHub Actions' }, ...shown }],
  });
  context.after(() => registry.stop());
  const authorization = join(work, 'authorization.json');
  writeFileSync(authorization, JSON.stringify({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry.url, distTag: 'next', firstPublication: true, npmUser: 'GitHub Actions', trustedPublisher: declared }));
  return resultOf(command('confirm', receiptFile, '--registry', registry.url, '--dist-tag', 'next', '--authorization', authorization));
}

// The positive scenario needs the observation BLK1 asks of HOSTS: the registry double serves a provenance that states the provider, the
// repository and the workflow and names a subject digest. The double learns to serve it in the DO (a fixture change, not a requirement change).
const provenance = (subject: string, authentic = true, builder: string | null = 'https://github.com/actions/runner') => ({ attestations: { url: 'http://127.0.0.1:9/attestations', provenance: { predicateType: 'https://slsa.dev/provenance/v1', publisher: { repository: 'Kai-Hacks-AI/KAAL', path: '.github/workflows/kaal-publishing.yml', ref: 'refs/heads/main', builder }, subject, authentic } } });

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

test('TC74 verifies CHG30/GAP1: a complete correspondence passes, and only when the provenance is bound to the published artifact', async context => {
  const { toolTarball, command, pick } = setup(context);
  const receipt = output(command('pack', pick('publisher-correspondence').handoff, '--tool-tarball', toolTarball));
  assert.equal((await confirmWith(context, descriptive, { ...registryStates, ...provenance(receipt.tarballIntegrity) }, receipt)).outcome, 'PASS', 'every declared part is established and bound to this artifact');
  assert.equal((await confirmWith(context, descriptive, { ...registryStates, ...provenance('sha512-AAAA') }, receipt)).outcome, 'FAIL', 'a provenance of another artifact');
});

test('TC74 verifies CHG30/GAP1: matching descriptive fields alone are insufficient, so a registry that states nothing about the provenance is UNKNOWN, never PASS', async context => {
  const result = await confirmWith(context, descriptive, registryStates);
  assert.notEqual(result.outcome, 'PASS');
});

test('TC74 verifies CHG30/GAP1: a provenance whose authenticity is not established, or provider evidence that contradicts (FAIL), is missing or is unknown to the table (UNKNOWN), and the result lists every part', async context => {
  const { toolTarball, command, pick } = setup(context);
  const receipt = output(command('pack', pick('publisher-correspondence').handoff, '--tool-tarball', toolTarball));
  const unproven = await confirmWith(context, descriptive, { ...registryStates, ...provenance(receipt.tarballIntegrity, false) }, receipt);
  assert.equal(unproven.outcome, 'UNKNOWN', 'every part agrees, but authenticity is only stated');
  const contradicting = await confirmWith(context, descriptive, { ...registryStates, npmUser: { name: 'GitLab CI' }, ...provenance(receipt.tarballIntegrity, true, 'https://gitlab.com/runner') }, receipt);
  assert.equal(contradicting.outcome, 'FAIL', 'repository and workflow match, but the observed provider is another one');
  const missing = await confirmWith(context, descriptive, { ...registryStates, npmUser: null, ...provenance(receipt.tarballIntegrity, true, null) }, receipt);
  assert.equal(missing.outcome, 'UNKNOWN', 'repository and workflow match, but no observation establishes a provider');
  const unnamed = await confirmWith(context, { ...descriptive, provider: 'some-other-target' }, { ...registryStates, npmUser: { name: 'Some Other Target' }, ...provenance(receipt.tarballIntegrity, true, 'https://example.invalid/runner') }, receipt);
  assert.equal(unnamed.outcome, 'UNKNOWN', 'observed provider evidence the table does not name is never guessed');
  const parts = (await confirmWith(context, descriptive, { ...registryStates, ...provenance(receipt.tarballIntegrity) }, receipt)).detail.publisher;
  for (const part of ['provider', 'repository', 'workflow']) assert.ok(parts.some((entry: any) => entry.part === part && 'declared' in entry && 'observed' in entry && entry.verdict), \`the result lists \${part}\`);
});
