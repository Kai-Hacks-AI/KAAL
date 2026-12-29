/*---
id: TC602
guid: 4b8b3e06-4255-4506-b224-d852f2b3b1db
verifies: [6faf1157-4f03-4a89-89ac-d3f6fbe69b3b]
---*/
// Change Case of CHG30: it dies with the Change. It runs the registry judgement of Confirm on a canned registry answer.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, chmodSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const cut = (begin: string, end: string) => {
  const a = y.indexOf(begin), b = y.indexOf(end);
  assert.ok(a >= 0 && b > a, `${begin} block is found`);
  return y.slice(y.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};

const defaultIdentities = { approver: { name: 'kai', email: 'k@example.com' }, trustedPublisher: { id: 'github', oidcConfigId: 'oidc:1' }, provenance: { repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', commit: 'b'.repeat(40) } };
// Receipt and authorization follow CHG30 item 2 and 3. A fake npm answers a `view` of the version (integrity and the dist-tags map, with the tags at the top level as npm gives them; the provenance is the HOSTS observation file the job reads since engineering/CHG81, built here from `identities.provenance`; null means no observation) and a `view` of the version list from canned files.
const judge = (opts: { first?: boolean; receiptFirst?: boolean; noAuthorization?: boolean; stageRun?: string; version?: string; tags: Record<string, string>; versions: string[]; integrity?: string; identities?: unknown; packages?: { outcome: string; exit: number; envelope?: string } }) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg30-j-')); mkdirSync(join(dir, 'bin')); mkdirSync(join(dir, 'staged'));
  const version = opts.version ?? '0.0.1-rc.0';
  const authorization = { name: '@kaihacksai/kaal-x', version, integrity: 'sha512-A', distTag: 'next', registry: 'https://registry.npmjs.org/', sourceRevision: 'a'.repeat(40), ...(opts.first ? { firstPublication: true } : {}) };
  // The receipt is the Ship receipt of PACKAGES: tarballIntegrity, and the authorization's declarations copied as given.
  const receipt = { name: authorization.name, version, tarball: 'x.tgz', tarballIntegrity: 'sha512-A', identity: { version: 1, digest: 'sha512-B' }, registry: authorization.registry, distTag: 'next', authorization: { digest: 'sha512-C', sourceRevision: authorization.sourceRevision, firstPublication: opts.receiptFirst ?? opts.first ?? false }, npm: { outcome: 'staged', npmVersion: '11.15.0', exitCode: 0 } };
  writeFileSync(join(dir, 'staged/receipt.json'), JSON.stringify(receipt));
  const receiptBefore = readFileSync(join(dir, 'staged/receipt.json'), 'utf8');
  if (!opts.noAuthorization) writeFileSync(join(dir, 'staged/authorization.json'), JSON.stringify(authorization));
  writeFileSync(join(dir, 'staged/stage.json'), JSON.stringify({ stageRun: opts.stageRun ?? '777', dispatchedRevision: 'b'.repeat(40) }));
  writeFileSync(join(dir, 'view.json'), JSON.stringify({ 'dist.integrity': opts.integrity ?? 'sha512-A', ...opts.tags, }));
  // engineering/CHG81: the job reads the verified HOSTS observation (PROVENANCE_OBSERVATION), not the dist-tags: one authentic SLSA attestation naming the repository, the workflow path and the commit.
  const prov = opts.identities === null ? null : ((opts.identities ?? defaultIdentities) as any).provenance;
  const observation = join(dir, 'provenance.json');
  if (prov) writeFileSync(observation, JSON.stringify({ outcome: 'PASS', detail: { provenance: { attestations: [{ predicateType: 'https://slsa.dev/provenance/v1', authentic: true, bound: true, publisher: { repository: `https://github.com/${prov.repository}`, path: `.github/workflows/${prov.workflow}` }, source: { commit: prov.commit } }] } } }));
  writeFileSync(join(dir, 'versions.json'), JSON.stringify(opts.versions));
  writeFileSync(join(dir, 'bin/npm'), '#!/bin/sh\ncase "$*" in *versions*) cat "$PWD/versions.json";; *) cat "$PWD/view.json";; esac\n'); chmodSync(join(dir, 'bin/npm'), 0o755);
  // PACKAGES' Confirm is stubbed at the place packages-tool.sh reaches it: the stub records what it was given and answers a canned result and exit code.
  // engineering/CHG43: Confirm is reached through the library entry (ship module: run and confirm) with Engineering's verifier, so the stub is the ship module.
  const root = join(dir, 'root'); const scripts = join(root, 'packages/kaal-packages/13-source/skills/kaal-packages/scripts'); mkdirSync(scripts, { recursive: true });
  writeFileSync(join(scripts, 'kaal-packages.ts'), [
    "import { readFileSync, appendFileSync } from 'node:fs';",
    "import { createHash } from 'node:crypto';",
    "const a = process.argv.slice(2);",
    "const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');",
    "appendFileSync(process.env.PK_LOG, JSON.stringify({ args: a, receipt: sha(a[1]), authorization: sha(a[a.indexOf('--authorization') + 1]) }) + '\\n');",
    "console.log(readFileSync(process.env.PK_ENVELOPE, 'utf8'));",
    "process.exit(Number(process.env.PK_EXIT));",
  ].join('\n'));
  writeFileSync(join(scripts, 'ship.ts'), [
    "import { readFileSync, appendFileSync } from 'node:fs';",
    "import { createHash } from 'node:crypto';",
    "const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');",
    "export async function confirm(receipt, args, extra = {}) { const a = ['confirm', receipt, ...args]; appendFileSync(process.env.PK_LOG, JSON.stringify({ args: a, receipt: sha(a[1]), authorization: sha(a[a.indexOf('--authorization') + 1]), verifier: typeof extra.verifier }) + '\\n'); return null; }",
    "export async function run(fn) { await fn(); console.log(readFileSync(process.env.PK_ENVELOPE, 'utf8')); return Number(process.env.PK_EXIT); }",
  ].join('\n'));
  const pk = opts.packages ?? { outcome: 'PASS', exit: 0 };
  writeFileSync(join(dir, 'pk-envelope.json'), pk.envelope ?? JSON.stringify({ tool: 'kaal-packages', execution: 'COMPLETED', outcome: pk.outcome, detail: { report: `${pk.outcome} from PACKAGES`, trace: { receiptDigest: 'sha512-R' } } }));
  const script = cut('# registry-judge-begin', '# registry-judge-end');
  const r = spawnSync('bash', ['-e', '-c', script], { cwd: dir, encoding: 'utf8', env: { PATH: `${join(dir, 'bin')}:${process.env.PATH}`, STAGED: 'staged', STAGE_RUN: '777', REGISTRY: 'https://registry.npmjs.org/', RUNNER_TEMP: dir, GITHUB_OUTPUT: join(dir, 'out'), GITHUB_STEP_SUMMARY: join(dir, 'sum'), NAME: authorization.name, VERSION: version, INTEGRITY: 'sha512-A', DIST_TAG: 'next', PLACEHOLDER_VERSION: '0.0.0-stage', PACKAGES_TOOL_SH: new URL('../../../../13-source/github/scripts/packages-tool.sh', import.meta.url).pathname, KAAL_REPO_ROOT: root, PK_LOG: join(dir, 'pk.log'), PK_ENVELOPE: join(dir, 'pk-envelope.json'), PK_EXIT: String(pk.exit), PROVENANCE_OBSERVATION: observation } });
  let confirm: any; try { confirm = JSON.parse(readFileSync(join(dir, 'confirm.json'), 'utf8')); } catch { /* not written */ }
  const receiptAfter = readFileSync(join(dir, 'staged/receipt.json'), 'utf8');
  let pkCalls: any[] = []; try { pkCalls = readFileSync(join(dir, 'pk.log'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)); } catch { /* PACKAGES was not called */ }
  const sha = (p: string) => { try { return createHash('sha256').update(readFileSync(join(dir, p))).digest('hex'); } catch { return ''; } };
  return { status: r.status, out: r.stderr + r.stdout, confirm, receiptBefore, receiptAfter, pkCalls, given: { receipt: sha('staged/receipt.json'), authorization: sha('staged/authorization.json') } };
};
const rc = '0.0.1-rc.0';
// A prerelease from the floor of the latest policy (0.0.1) on: a prerelease below it is no finding (CHG37 amendment 2).
const later = '0.0.2-rc.0';

test('GAP2: a declared first publication is accepted with latest and next on the release and the placeholder version beside it', () => {
  const r = judge({ first: true, tags: { latest: rc, next: rc }, versions: ['0.0.0-stage', rc] });
  assert.equal(r.status, 0, r.out);
});

test('GAP2: the same registry state without the declaration is FAIL, because latest points at a prerelease', () => {
  assert.notEqual(judge({ tags: { latest: later, next: rc }, versions: ['0.0.0-stage', rc] }).status, 0);
});

test('GAP2: a declared first publication is FAIL when the registry holds any other version, because the claim was false', () => {
  assert.notEqual(judge({ first: true, tags: { latest: rc, next: rc }, versions: ['0.0.0-stage', '0.0.5', rc] }).status, 0);
});

test('GAP2: an ordinary release still passes, with a stable latest of its own', () => {
  assert.equal(judge({ tags: { latest: '0.0.1', next: rc }, versions: ['0.0.1', rc] }).status, 0, 'a stable latest is not touched');
});

test('GAP2: whatever the outcome, Confirm writes confirm.json that names the receipt, the authorization and stage.json by digest and carries no workflow metadata', () => {
  for (const [why, o] of [['PASS', { first: true, tags: { latest: rc, next: rc }, versions: ['0.0.0-stage', rc] }], ['FAIL', { tags: { latest: later, next: rc }, versions: [rc] }], ['UNKNOWN', { tags: {}, versions: [], packages: { outcome: 'UNKNOWN', exit: 2 } }]] as const) {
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

test('GAP2: Confirm is PACKAGES\' Confirm: it runs through packages-tool.sh on the original receipt and authorization, unchanged, with the registry and the dist-tag', () => {
  const r = judge({ tags: { latest: '0.0.1', next: rc }, versions: ['0.0.1', rc] });
  assert.equal(r.status, 0, r.out);
  assert.equal(r.pkCalls.length, 1, 'PACKAGES\' Confirm ran once');
  assert.deepEqual(r.pkCalls[0].args.slice(0, 1).concat(r.pkCalls[0].args.slice(2)), ['confirm', '--registry', 'https://registry.npmjs.org/', '--dist-tag', 'next', '--authorization', r.pkCalls[0].args[r.pkCalls[0].args.indexOf('--authorization') + 1]], 'the verb, the registry, the dist-tag and the authorization');
  assert.equal(r.pkCalls[0].receipt, r.given.receipt, 'the receipt it read is the original');
  assert.equal(r.pkCalls[0].authorization, r.given.authorization, 'the authorization it read is the original');
  assert.equal(r.pkCalls[0].verifier, 'function', 'engineering/CHG43: Confirm is given the provenance verifier of Engineering');
  assert.deepEqual(r.confirm.packages?.detail?.trace, { receiptDigest: 'sha512-R' }, 'PACKAGES\' result is kept whole, with its trace');
  assert.doesNotMatch(y, /dist\.integrity|reg_integrity/, 'the workflow no longer compares the registry-reported integrity itself');
});

test('GAP2: a PACKAGES FAIL or UNKNOWN is never upgraded, and the workflow\'s own PASS does not change it', () => {
  const tags = { latest: '0.0.1', next: rc }, versions = ['0.0.1', rc];
  const fail = judge({ tags, versions, packages: { outcome: 'FAIL', exit: 1 } });
  assert.notEqual(fail.status, 0); assert.equal(fail.confirm.outcome, 'FAIL'); assert.match(fail.confirm.reason, /PACKAGES Confirm: FAIL/);
  const unknown = judge({ tags, versions, packages: { outcome: 'UNKNOWN', exit: 2 } });
  assert.notEqual(unknown.status, 0); assert.equal(unknown.confirm.outcome, 'UNKNOWN');
  assert.equal(unknown.confirm.packages.outcome, 'UNKNOWN', 'its outcome is preserved beside the workflow\'s');
});

test('GAP2: the outcome is the worst of PACKAGES\' and the workflow\'s own, and the workflow\'s findings are kept', () => {
  const bad = judge({ tags: { latest: later, next: rc }, versions: [rc], packages: { outcome: 'PASS', exit: 0 } });
  assert.equal(bad.confirm.outcome, 'FAIL', 'PACKAGES passes, the release policy does not');
  assert.match(JSON.stringify(bad.confirm.findings), /latest points at the prerelease/);
  const both = judge({ tags: { latest: later, next: rc }, versions: [rc], packages: { outcome: 'UNKNOWN', exit: 2 } });
  assert.equal(both.confirm.outcome, 'UNKNOWN', 'PACKAGES UNKNOWN, and nothing of the registry is read on top of it');
});

test('GAP2: a PACKAGES result that cannot be read, or that disagrees with its exit code, is ERROR and never PASS', () => {
  const tags = { latest: '0.0.1', next: rc }, versions = ['0.0.1', rc];
  assert.equal(judge({ tags, versions, packages: { outcome: 'PASS', exit: 0, envelope: 'not json' } }).confirm.outcome, 'ERROR');
  assert.equal(judge({ tags, versions, packages: { outcome: 'PASS', exit: 3 } }).confirm.outcome, 'ERROR', 'a PASS envelope with the ERROR exit code is not believed');
  assert.equal(judge({ tags, versions, packages: { outcome: 'FAIL', exit: 0 } }).confirm.outcome, 'ERROR', 'a FAIL envelope with a PASS exit code is not believed');
});

test('GAP2: the verified provenance is compared for the repository (workflow and commit are judged by PACKAGES Confirm and the relation block: TC797, CHG80 R3), and is UNKNOWN, never PASS, where there is none', () => {
  const tags = { latest: '0.0.1', next: rc }, versions = ['0.0.1', rc];
  const prov = defaultIdentities.provenance;
  assert.equal(judge({ tags, versions, identities: { provenance: prov } }).status, 0, 'a provenance that agrees passes');
  assert.equal(judge({ tags, versions, identities: { provenance: { ...prov, repository: 'x/y' } } }).confirm.outcome, 'FAIL', 'another repository in the verified provenance is FAIL');
  const none = judge({ tags, versions, identities: null });
  assert.equal(none.confirm.outcome, 'UNKNOWN', 'nothing observed is not a pass');
  assert.match(JSON.stringify(none.confirm.unobserved), /provenance/, 'and the provenance is named');
});

test('GAP2: Confirm refuses a receipt whose stage.json is not that of the staging run it was told to confirm, and leaves the receipt untouched', () => {
  const r = judge({ tags: { latest: '0.0.1', next: rc }, versions: ['0.0.1', rc], stageRun: '778' });
  assert.notEqual(r.status, 0);
  assert.equal(r.receiptBefore, r.receiptAfter, 'the receipt is never changed by Confirm');
});
