/*---
id: TC97
guid: e6a6bf3b-d63e-4025-b18a-f1f877318678
verifies: [877c1fbf-15b8-46ca-a5b9-6c456b1b264f]
---*/
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output } from './fixtures/pick-pack.ts';
import { setup } from './fixtures/source.ts';
import { confirm, ship } from '../13-source/skills/kaal-packages/scripts/ship.ts';
import { digest } from '../13-source/skills/kaal-packages/scripts/content.ts';
import { fakeNpm, startRegistry } from './fixtures/npmjs-double.ts';

// REQ37: a release staged on a registry declares the publisher it expects (provider, repository, workflow, ref: meaningful text, the provider
// one of the correspondence table's own entries). Ship refuses any other authorization before npm is asked; Confirm of a Ship receipt is never
// PASS without all four, names what is missing UNKNOWN, and never crashes on a name every object inherits. npm and the registry are doubles,
// and the verifier is a stand-in the caller injects, as in T16 (PACKAGES supplies none). Promoted from CHG38's TC95 and TC96.
const complete = { provider: 'github-actions', repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', ref: 'refs/heads/main' };

const stagingRegistry = 'http://127.0.0.1:9';

const packed = new WeakMap<object, any>();
function environment(context: any) {
  if (!packed.has(context)) {
    const { work, toolTarball, command, pick } = setup(context);
    const receipt = output(command('pack', pick('publisher-identity').handoff, '--tool-tarball', toolTarball));
    const receiptFile = join(work, 'pack.json');
    writeFileSync(receiptFile, JSON.stringify(receipt));
    packed.set(context, { work, receipt, receiptFile });
  }
  return packed.get(context);
}

let staging = 0;
async function stageUnder(context: any, trustedPublisher: unknown) {
  const { work, receipt, receiptFile } = environment(context);
  const file = (name: string, value: unknown) => { const path = join(work, `${name}-${++staging}.json`); writeFileSync(path, JSON.stringify(value)); return path; };
  const authorization = { name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: stagingRegistry, distTag: 'next', ...(trustedPublisher !== undefined && { trustedPublisher }) };
  const npm = fakeNpm(work);
  const outcome: any = await ship(receiptFile, ['--registry', stagingRegistry, '--dist-tag', 'next', '--authorization', file('authorization', authorization),
    '--policy', file('policy', { destination: stagingRegistry, mechanism: 'npmjs', release: 'staged', protections: ['trusted-publisher'] }),
    '--protection', file('protection', { destination: stagingRegistry, protection: 'trusted-publisher', verified: true }),
    '--receipt', join(work, `receipt-${++staging}.json`)], { npm: npm.npm });
  return { outcome, asked: npm.calls().length };
}

test('TC97 verifies REQ37: Ship: a complete declaration of the expected publisher stages as before', async context => {
  const { outcome, asked } = await stageUnder(context, complete);
  assert.equal(outcome.outcome, 'PASS', JSON.stringify(outcome.detail));
  assert.equal(asked, 1, 'npm is asked once to stage');
});

test('TC97 verifies REQ37: Ship: an authorization that names no publisher, or misses a part of it, is refused with FAIL before npm is asked, and the refusal names the part', async context => {
  const { provider: _p, ...noProvider } = complete;
  const { repository: _r, ...noRepository } = complete;
  const { workflow: _w, ...noWorkflow } = complete;
  const { ref: _f, ...noRef } = complete;
  const refused: [string, unknown, RegExp[]][] = [
    ['no trustedPublisher', undefined, [/trustedPublisher/]],
    ['a trustedPublisher that is not an object', 'github-actions', [/trustedPublisher/]],
    ['npmjs identifiers only', { id: 'github', oidcConfigId: 'oidc:1' }, [/provider/, /repository/, /workflow/, /\bref\b/]],
    ['no provider', noProvider, [/provider/]],
    ['no repository', noRepository, [/repository/]],
    ['no workflow', noWorkflow, [/workflow/]],
    ['no ref', noRef, [/\bref\b/]],
    ['an empty repository', { ...complete, repository: '' }, [/repository/]],
    ['a workflow that is not text', { ...complete, workflow: ['kaal-publishing.yml'] }, [/workflow/]],
    ['a provider the correspondence does not know (the rc.1 spelling)', { ...complete, provider: 'GitHub Actions' }, [/provider/]],
    // Meaningful text only: a part that is only whitespace declares nothing.
    ['a whitespace-only provider', { ...complete, provider: '   ' }, [/provider/]],
    ['a whitespace-only repository', { ...complete, repository: ' \t ' }, [/repository/]],
    ['a whitespace-only workflow', { ...complete, workflow: '\n' }, [/workflow/]],
    ['a whitespace-only ref', { ...complete, ref: '  ' }, [/\bref\b/]],
    // The table's own entries only: a name every object inherits is not a provider.
    ...['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__'].map(name => [`the inherited name ${name} as the provider`, { ...complete, provider: name }, [/provider/]] as [string, unknown, RegExp[]]),
  ];
  for (const [what, declared, named] of refused) {
    const { outcome, asked } = await stageUnder(context, declared);
    assert.equal(outcome.outcome, 'FAIL', `${what}: ${JSON.stringify(outcome.detail)}`);
    assert.equal(asked, 0, `${what}: npm is never asked`);
    for (const part of named) assert.match(String(outcome.detail?.refused ?? ''), part, `${what}: the refusal names ${part}`);
  }
});


const statementOf = (bundle: any) => JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8'));
const verifier = (bundle: any) => ({ verified: true, statement: statementOf(bundle) });

async function staged(context: any) {
  const { work, toolTarball, command, pick } = setup(context);
  const receipt = output(command('pack', pick('publisher-identity').handoff, '--tool-tarball', toolTarball));
  const packFile = join(work, 'pack.json');
  writeFileSync(packFile, JSON.stringify(receipt));
  const registry = await startRegistry(work, receipt.tarball, {
    name: receipt.name, distTags: { next: receipt.version },
    versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity, npmUser: { name: 'GitHub Actions' },
      provenance: { subject: receipt.tarballIntegrity, publisher: { repository: 'Kai-Hacks-AI/KAAL', path: '.github/workflows/kaal-publishing.yml', ref: 'refs/heads/main', builder: 'https://github.com/actions/runner' } } }],
  });
  context.after(() => registry.stop());
  const file = (name: string, value: unknown) => { const path = join(work, name); writeFileSync(path, JSON.stringify(value)); return path; };
  const authorizationOf = (trustedPublisher: unknown) => ({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry.url, distTag: 'next', npmUser: 'GitHub Actions', ...(trustedPublisher !== undefined && { trustedPublisher }) });
  // One real staging under the complete declaration gives the Ship receipt; npm is a double.
  const shipReceipt = join(work, 'receipt.json');
  const shipped: any = await ship(packFile, ['--registry', registry.url, '--dist-tag', 'next', '--authorization', file('authorization.json', authorizationOf(complete)),
    '--policy', file('policy.json', { destination: registry.url, mechanism: 'npmjs', release: 'staged', protections: ['trusted-publisher'] }),
    '--protection', file('protection.json', { destination: registry.url, protection: 'trusted-publisher', verified: true }),
    '--receipt', shipReceipt], { npm: fakeNpm(work).npm });
  assert.equal(shipped.outcome, 'PASS', JSON.stringify(shipped.detail));
  // Confirm under another declaration: the Ship receipt names that authorization by its digest, as a receipt Ship wrote before REQ37 would.
  let n = 0;
  const confirmUnder = async (trustedPublisher: unknown): Promise<any> => {
    const authorization = file(`authorization-${++n}.json`, authorizationOf(trustedPublisher));
    const written = JSON.parse(readFileSync(shipReceipt, 'utf8'));
    written.authorization.digest = await digest(readFileSync(authorization));
    const receiptFile = file(`receipt-${n}.json`, written);
    return await confirm(receiptFile, ['--registry', registry.url, '--dist-tag', 'next', '--authorization', authorization], { verifier });
  };
  return { confirmUnder };
}

test('TC97 verifies REQ37: Confirm: a complete declaration that the authentic, bound provenance establishes is PASS, and a contradicting part is FAIL', async context => {
  const { confirmUnder } = await staged(context);
  const passed = await confirmUnder(complete);
  assert.equal(passed.outcome, 'PASS', passed.detail?.report);
  assert.equal(passed.detail.receiptKind, 'ship');
  for (const part of ['repository', 'workflow', 'ref'] as const) {
    const failed = await confirmUnder({ ...complete, [part]: part === 'workflow' ? 'other.yml' : part === 'ref' ? 'refs/heads/other' : 'someone/else' });
    assert.equal(failed.outcome, 'FAIL', `another ${part}: ${failed.detail?.report}`);
  }
});

test('TC97 verifies REQ37: Confirm: a staged release whose authorization leaves a part of the publisher undeclared is never PASS, and the part is named', async context => {
  const { confirmUnder } = await staged(context);
  const { ref: _f, ...noRef } = complete;
  const { workflow: _w, ref: _g, ...noWorkflow } = complete;
  const undeclared: [string, unknown, string[]][] = [
    ['no trusted publisher', undefined, ['provider', 'repository', 'workflow', 'ref']],
    ['a provider only', { provider: 'github-actions' }, ['repository', 'workflow', 'ref']],
    ['no workflow and no ref', noWorkflow, ['workflow', 'ref']],
    ['no ref', noRef, ['ref']],
    // Meaningful text only: a whitespace-only part declares nothing, so it is UNKNOWN, not a contradiction.
    ['a whitespace-only repository', { ...complete, repository: '   ' }, ['repository']],
    ['a whitespace-only workflow and ref', { ...complete, workflow: '\t', ref: ' ' }, ['workflow', 'ref']],
  ];
  for (const [what, declared, missing] of undeclared) {
    const result = await confirmUnder(declared);
    assert.equal(result.outcome, 'UNKNOWN', `${what}: ${result.detail?.report}`);
    for (const part of missing) {
      assert.ok((result.detail.publisher ?? []).some((entry: any) => entry.part === part && entry.verdict === 'UNKNOWN'), `${what}: ${part} is listed as UNKNOWN`);
      assert.match(result.detail.report, new RegExp(`trustedPublisher\\.${part}\\b`), `${what}: the report names ${part}`);
    }
  }
});

// The table's own entries only. A name every object inherits is not a provider the correspondence knows: the
// observations establish github-actions, so the declaration contradicts them (FAIL, REQ29), and Confirm neither passes nor crashes. This
// holds for a staged release and for a manual first publication, which reach the same correspondence.
const INHERITED = ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__'];

test('TC97 verifies REQ37: Confirm: an inherited name as the provider is not a provider the correspondence knows, and Confirm of a staged release neither passes nor crashes', async context => {
  const { confirmUnder } = await staged(context);
  for (const name of INHERITED) {
    let result: any;
    await assert.doesNotReject(async () => { result = await confirmUnder({ ...complete, provider: name }); }, `${name}: Confirm answers`);
    assert.equal(result.outcome, 'FAIL', `${name}: ${result.detail?.report}`);
    assert.ok(result.detail.publisher.some((entry: any) => entry.part === 'provider' && entry.verdict === 'FAIL'), `${name}: the provider part contradicts the observations`);
  }
});

test('TC97 verifies REQ37: Confirm: an inherited name as the provider of a manual first publication neither passes nor crashes Confirm', async context => {
  const { work, toolTarball, command, pick } = setup(context);
  const receipt = output(command('pack', pick('publisher-identity-manual').handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, 'pack.json');
  writeFileSync(receiptFile, JSON.stringify(receipt));
  const registry = await startRegistry(work, receipt.tarball, {
    name: receipt.name, distTags: { next: receipt.version },
    versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity, npmUser: { name: 'GitHub Actions' },
      provenance: { subject: receipt.tarballIntegrity, publisher: { repository: 'Kai-Hacks-AI/KAAL', path: '.github/workflows/kaal-publishing.yml', ref: 'refs/heads/main', builder: 'https://github.com/actions/runner' } } }],
  });
  context.after(() => registry.stop());
  for (const name of INHERITED) {
    const authorization = join(work, `manual-${name}.json`);
    writeFileSync(authorization, JSON.stringify({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry.url, distTag: 'next', firstPublication: true, npmUser: 'GitHub Actions', trustedPublisher: { ...complete, provider: name } }));
    let result: any;
    await assert.doesNotReject(async () => { result = await confirm(receiptFile, ['--registry', registry.url, '--dist-tag', 'next', '--authorization', authorization], { verifier }); }, `${name}: Confirm answers`);
    assert.equal(result.outcome, 'FAIL', `${name}: ${result.detail?.report}`);
  }
});
