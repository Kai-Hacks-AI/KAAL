/*---
id: TC602
guid: 4b8b3e06-4255-4506-b224-d852f2b3b1db
verifies: [6faf1157-4f03-4a89-89ac-d3f6fbe69b3b]
---*/
// Change Case of CHG30: it dies with the Change. It runs the registry judgement of Confirm on a canned registry answer.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, chmodSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../wiring/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const cut = (begin: string, end: string) => {
  const a = y.indexOf(begin), b = y.indexOf(end);
  assert.ok(a >= 0 && b > a, `${begin} block is found`);
  return y.slice(y.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};

const defaultIdentities = { approver: { name: 'kai', email: 'k@example.com' }, trustedPublisher: { id: 'github', oidcConfigId: 'oidc:1' }, provenance: { repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', commit: 'b'.repeat(40) } };
// Receipt and authorization follow CHG30 item 2 and 3. A fake npm answers a `view` of the version (integrity and dist-tags) and a `view` of the version list from canned files.
const judge = (opts: { first?: boolean; receiptFirst?: boolean; noAuthorization?: boolean; stageRun?: string; version?: string; tags: Record<string, string>; versions: string[]; integrity?: string; identities?: unknown; approver?: string; oidcConfigId?: string }) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg30-j-')); mkdirSync(join(dir, 'bin')); mkdirSync(join(dir, 'staged'));
  const version = opts.version ?? '0.0.1-rc.0';
  const authorization = { ...(opts.approver ? { approver: opts.approver } : {}), ...(opts.oidcConfigId ? { oidcConfigId: opts.oidcConfigId } : {}), name: '@kaihacksai/kaal-x', version, integrity: 'sha512-A', distTag: 'next', registry: 'https://registry.npmjs.org/', sourceRevision: 'a'.repeat(40), ...(opts.first ? { firstPublication: true } : {}) };
  // The receipt is the Ship receipt of PACKAGES: tarballIntegrity, and the authorization's declarations copied as given.
  const receipt = { name: authorization.name, version, tarball: 'x.tgz', tarballIntegrity: 'sha512-A', identity: { version: 1, digest: 'sha512-B' }, registry: authorization.registry, distTag: 'next', authorization: { digest: 'sha512-C', sourceRevision: authorization.sourceRevision, firstPublication: opts.receiptFirst ?? opts.first ?? false }, npm: { outcome: 'staged', npmVersion: '11.15.0', exitCode: 0 } };
  writeFileSync(join(dir, 'staged/receipt.json'), JSON.stringify(receipt));
  const receiptBefore = readFileSync(join(dir, 'staged/receipt.json'), 'utf8');
  if (!opts.noAuthorization) writeFileSync(join(dir, 'staged/authorization.json'), JSON.stringify(authorization));
  writeFileSync(join(dir, 'staged/stage.json'), JSON.stringify({ stageRun: opts.stageRun ?? '777', dispatchedRevision: 'b'.repeat(40) }));
  writeFileSync(join(dir, 'view.json'), JSON.stringify({ 'dist.integrity': opts.integrity ?? 'sha512-A', 'dist-tags': opts.tags, ...(opts.identities === null ? {} : { identities: opts.identities ?? defaultIdentities }) }));
  writeFileSync(join(dir, 'versions.json'), JSON.stringify(opts.versions));
  writeFileSync(join(dir, 'bin/npm'), '#!/bin/sh\ncase "$*" in *versions*) cat "$PWD/versions.json";; *) cat "$PWD/view.json";; esac\n'); chmodSync(join(dir, 'bin/npm'), 0o755);
  const script = cut('# registry-judge-begin', '# registry-judge-end');
  const r = spawnSync('bash', ['-e', '-c', script], { cwd: dir, encoding: 'utf8', env: { PATH: `${join(dir, 'bin')}:${process.env.PATH}`, STAGED: 'staged', STAGE_RUN: '777', REGISTRY: 'https://registry.npmjs.org/', RUNNER_TEMP: dir, GITHUB_OUTPUT: join(dir, 'out'), GITHUB_STEP_SUMMARY: join(dir, 'sum'), NAME: authorization.name, VERSION: version, INTEGRITY: 'sha512-A', DIST_TAG: 'next', PLACEHOLDER_VERSION: '0.0.0-stage' } });
  let confirm: any; try { confirm = JSON.parse(readFileSync(join(dir, 'confirm.json'), 'utf8')); } catch { /* not written */ }
  const receiptAfter = readFileSync(join(dir, 'staged/receipt.json'), 'utf8');
  return { status: r.status, out: r.stderr + r.stdout, confirm, receiptBefore, receiptAfter };
};
const rc = '0.0.1-rc.0';

test('GAP2: a declared first publication is accepted with latest and next on the release and the placeholder version beside it', () => {
  const r = judge({ first: true, tags: { latest: rc, next: rc }, versions: ['0.0.0-stage', rc] });
  assert.equal(r.status, 0, r.out);
});

test('GAP2: the same registry state without the declaration is FAIL, because latest points at a prerelease', () => {
  assert.notEqual(judge({ tags: { latest: rc, next: rc }, versions: ['0.0.0-stage', rc] }).status, 0);
});

test('GAP2: a declared first publication is FAIL when the registry holds any other version, because the claim was false', () => {
  assert.notEqual(judge({ first: true, tags: { latest: rc, next: rc }, versions: ['0.0.0-stage', '0.0.5', rc] }).status, 0);
});

test('GAP2: an ordinary release still passes, with a stable latest of its own, and receipt and authorization must agree on the declaration', () => {
  assert.equal(judge({ tags: { latest: '0.0.1', next: rc }, versions: ['0.0.1', rc] }).status, 0, 'a stable latest is not touched');
  assert.notEqual(judge({ first: true, receiptFirst: false, tags: { latest: rc, next: rc }, versions: ['0.0.0-stage', rc] }).status, 0, 'a receipt that disagrees with the authorization on firstPublication is refused');
});

test('GAP2: whatever the outcome, Confirm writes confirm.json that names the receipt, the authorization and stage.json by digest and carries no workflow metadata', () => {
  for (const [why, o] of [['PASS', { first: true, tags: { latest: rc, next: rc }, versions: ['0.0.0-stage', rc] }], ['FAIL', { tags: { latest: rc, next: rc }, versions: [rc] }], ['UNKNOWN', { tags: {}, versions: [], integrity: '' }]] as const) {
    const r = judge(o);
    assert.ok(r.confirm, `${why}: confirm.json is written`);
    assert.equal(r.confirm.outcome, why, `${why}: the outcome is recorded`);
    assert.match(r.confirm.trace?.receipt ?? '', /^sha512-/, `${why}: the receipt is named by digest`);
    assert.match(r.confirm.trace?.authorization ?? '', /^sha512-/, `${why}: the authorization is named by digest`);
    assert.match(r.confirm.trace?.stage ?? '', /^sha512-/, `${why}: stage.json is named by digest`);
    assert.equal(r.confirm.stageRun, undefined, `${why}: workflow metadata is not copied into confirm.json`);
    assert.equal(r.confirm.dispatchedRevision, undefined, `${why}: nor the dispatched revision`);
  }
});

test('GAP2: a missing authorization is FAIL and never lets the first-publication exception apply', () => {
  assert.notEqual(judge({ first: true, noAuthorization: true, tags: { latest: rc, next: rc }, versions: ['0.0.0-stage', rc] }).status, 0);
});

test('GAP2: observed identities must agree with the authorized release; presence is not enough; a required identity that cannot be observed is UNKNOWN, never PASS', () => {
  const tags = { latest: '0.0.1', next: rc }, versions = ['0.0.1', rc];
  const agree = defaultIdentities;
  assert.equal(judge({ tags, versions, identities: agree }).status, 0, 'identities that agree pass');
  for (const [why, ids] of [
    ['another trusted publisher kind', { ...agree, trustedPublisher: { ...agree.trustedPublisher, id: 'gitlab' } }],
    ['another repository in the provenance', { ...agree, provenance: { ...agree.provenance, repository: 'x/y' } }],
    ['another workflow in the provenance', { ...agree, provenance: { ...agree.provenance, workflow: 'other.yml' } }],
    ['another commit in the provenance', { ...agree, provenance: { ...agree.provenance, commit: 'c'.repeat(40) } }],
  ] as const) assert.notEqual(judge({ tags, versions, identities: ids }).status, 0, why + ' is FAIL although the identity is present');
  const none = judge({ tags, versions, identities: null });
  assert.notEqual(none.status, 0, 'nothing observable is not a pass');
  assert.equal(none.confirm.outcome, 'UNKNOWN');
  assert.match(JSON.stringify(none.confirm.unobserved), /trustedPublisher/, 'the unobserved trusted publisher is named');
  const { provenance: _p, ...noProvenance } = agree;
  const nop = judge({ tags, versions, identities: noProvenance });
  assert.equal(nop.confirm.outcome, 'UNKNOWN', 'repository, workflow and commit are public only through a provenance attestation: without one they are UNKNOWN');
  assert.match(JSON.stringify(nop.confirm.unobserved), /provenance/, 'and the provenance is named');
});

test('GAP2: the trusted publisher config id is compared with the Owner-declared one when there is one, and only recorded when there is not', () => {
  const tags = { latest: '0.0.1', next: rc }, versions = ['0.0.1', rc];
  assert.equal(judge({ tags, versions, oidcConfigId: 'oidc:1' }).status, 0, 'the declared config id equals the observed one');
  assert.equal(judge({ tags, versions, oidcConfigId: 'oidc:2' }).confirm.outcome, 'FAIL', 'a different config id is FAIL');
  const undeclared = judge({ tags, versions });
  assert.equal(undeclared.confirm.identities?.trustedPublisher?.oidcConfigId, 'oidc:1', 'with none declared the observed id is recorded');
  assert.equal(undeclared.confirm.identities?.trustedPublisher?.verified, false, 'and not claimed as verified');
});

test('GAP2: an approver the authorization names is required; unobservable is UNKNOWN, a different one is FAIL, and none named asks nothing', () => {
  const tags = { latest: '0.0.1', next: rc }, versions = ['0.0.1', rc];
  assert.equal(judge({ tags, versions, approver: 'kai', identities: { ...defaultIdentities, approver: { name: 'kai', email: 'k@example.com' } } }).status, 0);
  assert.equal(judge({ tags, versions, approver: 'kai', identities: { ...defaultIdentities, approver: { name: 'mallory', email: 'm@example.com' } } }).confirm.outcome, 'FAIL');
  const { approver: _a, ...noApprover } = defaultIdentities;
  assert.equal(judge({ tags, versions, approver: 'kai', identities: noApprover }).confirm.outcome, 'UNKNOWN', 'named but not observable');
  assert.equal(judge({ tags, versions, identities: noApprover }).status, 0, 'no approver named: none required');
});

test('GAP2: Confirm refuses a receipt whose stage.json is not that of the staging run it was told to confirm, and leaves the receipt untouched', () => {
  const r = judge({ tags: { latest: '0.0.1', next: rc }, versions: ['0.0.1', rc], stageRun: '778' });
  assert.notEqual(r.status, 0);
  assert.equal(r.receiptBefore, r.receiptAfter, 'the receipt is never changed by Confirm');
});
