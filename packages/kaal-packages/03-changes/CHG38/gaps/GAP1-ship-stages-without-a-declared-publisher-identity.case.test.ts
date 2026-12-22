/*---
id: TC95
guid: 3a6f988a-302d-4468-bb3e-7b28b8b6591d
verifies: [6b671cf7-2d8d-4d0d-9005-96e93572ab69]
---*/
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { released } from '../../../11-requirements/fixtures/release.ts';
import { ship } from '../../../13-source/skills/kaal-packages/scripts/ship.ts';
import { fakeNpm } from '../../../11-requirements/fixtures/npmjs-double.ts';

// CHG38 GAP1: Ship to a registry stages only under an authorization that names the publisher it expects (REQ37). npm is a double that
// records every call, so "before npm is asked" is observed, not assumed.
const complete = { provider: 'github-actions', repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', ref: 'refs/heads/main' };
const registry = 'http://127.0.0.1:9';

const packed = new WeakMap<object, any>();
function environment(context: any) {
  if (!packed.has(context)) {
    const { work, toolTarball, command, pick } = setup(context);
    const receipt = output(command('pack', pick('publisher-identity').handoff, '--tool-tarball', toolTarball));
    const receiptFile = join(work, 'pack.json');
    writeFileSync(receiptFile, JSON.stringify(receipt));
    // The release tag stands for the source (REQ34, CHG39), so the publisher declaration decides.
    packed.set(context, { work, receipt, receiptFile, release: released(join(work, 'publisher-identity'), receipt) });
  }
  return packed.get(context);
}

let n = 0;
async function stageUnder(context: any, trustedPublisher: unknown) {
  const { work, receipt, receiptFile, release } = environment(context);
  const file = (name: string, value: unknown) => { const path = join(work, `${name}-${++n}.json`); writeFileSync(path, JSON.stringify(value)); return path; };
  const authorization = { name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry, distTag: 'next', sourceRevision: release.sourceRevision, ...(trustedPublisher !== undefined && { trustedPublisher }) };
  const npm = fakeNpm(work);
  const outcome: any = await ship(receiptFile, ['--registry', registry, '--dist-tag', 'next', '--authorization', file('authorization', authorization),
    '--policy', file('policy', { destination: registry, mechanism: 'npmjs', release: 'staged', protections: ['trusted-publisher'] }),
    '--protection', file('protection', { destination: registry, protection: 'trusted-publisher', verified: true }),
    '--receipt', join(work, `receipt-${++n}.json`), ...release.args], { npm: npm.npm });
  return { outcome, asked: npm.calls().length };
}

test('TC95 verifies CHG38/GAP1: a complete declaration of the expected publisher stages as before', async context => {
  const { outcome, asked } = await stageUnder(context, complete);
  assert.equal(outcome.outcome, 'PASS', JSON.stringify(outcome.detail));
  assert.equal(asked, 1, 'npm is asked once to stage');
});

test('TC95 verifies CHG38/GAP1: an authorization that names no publisher, or misses a part of it, is refused with FAIL before npm is asked, and the refusal names the part', async context => {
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
    // Meaningful text only (CPO review of #5302): a part that is only whitespace declares nothing.
    ['a whitespace-only provider', { ...complete, provider: '   ' }, [/provider/]],
    ['a whitespace-only repository', { ...complete, repository: ' \t ' }, [/repository/]],
    ['a whitespace-only workflow', { ...complete, workflow: '\n' }, [/workflow/]],
    ['a whitespace-only ref', { ...complete, ref: '  ' }, [/\bref\b/]],
    // The table's own entries only (CPO review of #5302): a name every object inherits is not a provider.
    ...['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__'].map(name => [`the inherited name ${name} as the provider`, { ...complete, provider: name }, [/provider/]] as [string, unknown, RegExp[]]),
  ];
  for (const [what, declared, named] of refused) {
    const { outcome, asked } = await stageUnder(context, declared);
    assert.equal(outcome.outcome, 'FAIL', `${what}: ${JSON.stringify(outcome.detail)}`);
    assert.equal(asked, 0, `${what}: npm is never asked`);
    for (const part of named) assert.match(String(outcome.detail?.refused ?? ''), part, `${what}: the refusal names ${part}`);
  }
});
