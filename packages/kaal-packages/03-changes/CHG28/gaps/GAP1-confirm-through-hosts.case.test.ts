/*---
id: TC68
guid: 35324e9e-51a8-4e77-912c-77d715ded0ec
verifies: [3676fd37-8255-40ae-8fdc-345b916f41e5]
---*/
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { output } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { startRegistry, type State } from './double.ts';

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
  return { work, receipt, registry, confirm };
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

test('TC68 verifies CHG28/GAP1: the identities the registry shows must agree with the authorization, and presence alone is not agreement', { skip: !shares }, async context => {
  const { work, receipt, registry, confirm } = await published(context);
  const declared = { npmUser: 'GitHub Actions', trustedPublisher: { id: 'github', oidcConfigId: 'oidc:1' }, approver: { name: 'owner', email: 'owner@example.com' } };
  const authorization = join(work, 'authorization.json');
  writeFileSync(authorization, JSON.stringify({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination: registry.url, distTag: 'next', ...declared }));
  const serve = (shown: Record<string, unknown>) => registry.serve({ name: receipt.name, distTags: { next: receipt.version }, versions: [{ version: receipt.version, integrity: receipt.tarballIntegrity, ...shown, ...(typeof shown.npmUser === 'string' && { npmUser: { name: shown.npmUser } }) }] });
  serve(declared);
  assert.equal(resultOf(confirm('--authorization', authorization)).outcome, 'PASS', 'every declared identity is shown and equal');
  for (const [what, shown, outcome] of [
    ['another trusted publisher', { ...declared, trustedPublisher: { id: 'github', oidcConfigId: 'oidc:2' } }, 'FAIL'],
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
  assert.equal(resultOf(confirm('--authorization', lone)).outcome, 'UNKNOWN', 'identities shown that nothing declares cannot be agreed with');
});
