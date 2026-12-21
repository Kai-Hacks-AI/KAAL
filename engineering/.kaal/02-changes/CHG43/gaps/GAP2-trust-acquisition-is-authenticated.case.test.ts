/*---
id: TC780
guid: 52f3e92d-ae40-41a0-aaaf-2123a941eee9
verifies: [0b44f303-2a48-4309-b5b0-865698343fd2]
---*/
// Change Test Case of CHG43 (amendment 1, review of #5290): it dies with the Change. A manifest of declared digests and dates is no evidence of how
// the material was acquired. The acquisition evidence is kept with the snapshot (trust/acquisition/: every TUF metadata file used, from the bootstrap
// root on, and the acquisition record), pinned by the manifest, and checked offline by trust-check.mjs:
// - the root chain is verified from the recorded bootstrap;
// - timestamp, snapshot, targets and the delegated npm role are each signed by a threshold of their keys, agree on versions, and were unexpired
//   when the material was acquired;
// - the SHA-256 and length TUF signed are those of the pinned trusted root and npm keys;
// - the authoritative expiries and the expiry follow from the signed metadata.
// Each variant changes one thing, with the manifest pins recomputed so that only that change differs; none may PASS. No trust fetcher runs at run time.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { at, installed, scriptsSource, trustTree, verifierSource, type Tree } from './provenance.fixture.ts';
import { approvedOf, syntheticTrust } from './tuf-repo.fixture.ts';

const check = async (trustDir: string, options?: object) => (await import(pathToFileURL(join(installed().verifier, 'trust-check.mjs')).href)).checkAcquisition(trustDir, options);
const record = (t: Tree) => t.read('acquisition/acquisition.json');
const targetsFile = (t: Tree) => `acquisition/${record(t).targets}.targets.json`;
const npmFile = (t: Tree) => `acquisition/${record(t).npm}.registry.npmjs.org.json`;
const flip = (hex: string) => (hex.slice(0, -2) + (hex.slice(-2) === '00' ? '01' : '00'));

test('GAP2: the recorded acquisition of the pinned material checks offline: PASS, and the command exits 0', async () => {
  assert.ok(existsSync(join(verifierSource, 'trust/acquisition/acquisition.json')), 'the acquisition record is kept with the snapshot');
  const r = await check(join(installed().verifier, 'trust'));
  assert.deepEqual(r, { outcome: 'PASS', findings: [] });
  const cli = spawnSync(process.execPath, [join(installed().verifier, 'trust-check.mjs')], { encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stdout + cli.stderr);
  assert.equal(JSON.parse(cli.stdout.trim()).outcome, 'PASS');
});

test('GAP2: the acquisition record names the TUF repository, the bootstrap root the reviewer accepts, and every metadata version used', () => {
  const rec = JSON.parse(readFileSync(join(verifierSource, 'trust/acquisition/acquisition.json'), 'utf8'));
  assert.equal(rec.repository, 'https://tuf-repo-cdn.sigstore.dev');
  assert.ok(typeof rec.bootstrap?.source === 'string' && rec.bootstrap.source.length > 0 && /^[0-9a-f]{64}$/.test(rec.bootstrap.sha256), 'the bootstrap is named and pinned');
  assert.ok(Array.isArray(rec.roots) && rec.roots[0] === rec.bootstrap.version);
  for (const k of ['snapshot', 'targets', 'npm']) assert.ok(Number.isInteger(rec[k]), `${k} version`);
  assert.equal(rec.acquiredAt, JSON.parse(readFileSync(join(verifierSource, 'trust/manifest.json'), 'utf8')).retrieved);
  assert.ok(rec.freshness?.timestamp, 'the freshness the timestamp signed is recorded');
});

for (const [why, change] of [
  ['a trusted root other than the target TUF signed', (t: Tree) => { const r = t.read('trusted-root.json'); r.tlogs = r.tlogs.slice(1); t.write('trusted-root.json', JSON.stringify(r)); }],
  ['a trusted root of the length TUF signed with other content', (t: Tree) => { const raw = t.raw('trusted-root.json'); const changed = raw.replace('version=0.1', 'version=0.2'); assert.notEqual(changed, raw); assert.equal(changed.length, raw.length); t.write('trusted-root.json', changed); }],
  ['npm keys other than the target the npm role signed', (t: Tree) => { const k = t.read('npm-keys.json'); k.keys = k.keys.slice(1); t.write('npm-keys.json', JSON.stringify(k)); }],
  ['a targets signature that does not verify', (t: Tree) => { const m = t.read(targetsFile(t)); for (const s of m.signatures) s.sig = flip(s.sig); t.write(targetsFile(t), m); }],
  ['an npm role with its signature removed', (t: Tree) => { const m = t.read(npmFile(t)); m.signatures = []; t.write(npmFile(t), m); }],
  ['a timestamp signature that does not verify', (t: Tree) => { const m = t.read('acquisition/timestamp.json'); for (const s of m.signatures) s.sig = flip(s.sig); t.write('acquisition/timestamp.json', m); }],
  ['an acquisition after the signed timestamp had expired', (t: Tree) => {
    const rec = record(t); const late = new Date(Date.parse(t.read('acquisition/timestamp.json').signed.expires) + 1000).toISOString();
    rec.acquiredAt = late; t.write('acquisition/acquisition.json', rec);
    const m = t.read('manifest.json'); m.retrieved = late; t.write('manifest.json', m);
  }],
  ['a manifest retrieval that is not the acquisition time', (t: Tree) => { const m = t.read('manifest.json'); m.retrieved = new Date(Date.parse(m.retrieved) + 3_600_000).toISOString(); t.write('manifest.json', m); }],
  ['authoritative expiries that omit the npm role', (t: Tree) => { const m = t.read('manifest.json'); m.authoritativeExpiries = m.authoritativeExpiries.filter((a: any) => !a.source.includes('registry.npmjs.org')); t.write('manifest.json', m); }],
  ['an expiry later than the earliest signed expiry', (t: Tree) => { const m = t.read('manifest.json'); m.expires = new Date(Date.parse(m.expires) + 86_400_000).toISOString(); t.write('manifest.json', m); }],
  ['a first root other than the recorded bootstrap', (t: Tree) => { const rec = record(t); rec.bootstrap.sha256 = '0'.repeat(64); t.write('acquisition/acquisition.json', rec); }],
  ['a newer root that the previous root did not sign', (t: Tree) => {
    const rec = record(t); const last = rec.roots[rec.roots.length - 1]; const r = t.read(`acquisition/${last}.root.json`);
    r.signed.version = last + 1; t.write(`acquisition/${last + 1}.root.json`, r); rec.roots.push(last + 1); t.write('acquisition/acquisition.json', rec);
    const m = t.read('manifest.json'); m.files.push({ name: `acquisition/${last + 1}.root.json`, source: 'forged', sha256: '' }); t.write('manifest.json', m);
  }],
  ['an evidence file the manifest does not pin', (t: Tree) => { const m = t.read('manifest.json'); m.files = m.files.filter((f: any) => f.name !== 'acquisition/timestamp.json'); t.write('manifest.json', m); }],
] as const) {
  test(`GAP2: ${why} is FAIL, never PASS`, async () => {
    const r = await check(await trustTree(change));
    assert.equal(r.outcome, 'FAIL', JSON.stringify(r));
  });
}

test('GAP2: missing acquisition evidence is not PASS', async () => {
  const r = await check(await trustTree((t) => t.remove('acquisition/timestamp.json')));
  assert.notEqual(r.outcome, 'PASS');
  const none = await check(await trustTree((t) => t.remove('acquisition/acquisition.json')));
  assert.notEqual(none.outcome, 'PASS');
});

test('GAP2: acquisition is never a run-time step: no workflow runs it, the verifier imports neither, and the check uses no network', () => {
  const workflows = at('engineering/13-source/github/workflows');
  for (const f of readdirSync(workflows).filter((n) => n.endsWith('.yml'))) assert.doesNotMatch(readFileSync(join(workflows, f), 'utf8'), /acquire\.mjs/, `${f} does not acquire trust material`);
  const verifier = readFileSync(join(scriptsSource, 'provenance/verifier.mjs'), 'utf8');
  assert.doesNotMatch(verifier, /acquire\.mjs|trust-check\.mjs/);
  const checker = readFileSync(join(scriptsSource, 'provenance/trust-check.mjs'), 'utf8');
  assert.doesNotMatch(checker, /\bfetch\(|node:https?|node:net|node:dns/);
  assert.ok(existsSync(join(scriptsSource, 'provenance/acquire.mjs')), 'acquisition is scripted, so a refresh can be repeated and reviewed');
});

// DO: no CI row runs Case files under scripts/ today (the standard row runs workflows/*.test.ts): the durable Case is run by the reviewer of a refresh,
// and making it a CI row is a follow-up with the owner of the workflow standard.
test('GAP2: a durable Case beside the verifier checks the acquisition against the material approved on main', () => {
  const durable = join(scriptsSource, 'provenance/trust.case.test.ts');
  assert.ok(existsSync(durable), 'engineering/13-source/github/scripts/provenance/trust.case.test.ts exists');
  assert.match(readFileSync(durable, 'utf8'), /checkAcquisition/);
  assert.match(readFileSync(durable, 'utf8'), /approved: approvedOnMain\(\)/, 'the durable Case anchors the history to the approved material on main');
});

// DO (CPO on #5290): the check applies the TUF client workflow by the reference client's own machinery (tuf-js). On a synthetic repository in
// Sigstore's shape, signed with keys made in the fixture, each property is changed alone with every signature valid.
test('GAP2 (DO): the check uses the TUF reference client\'s trusted-metadata store, pinned in the acquisition tool that no workflow installs', () => {
  const checker = readFileSync(join(scriptsSource, 'provenance/trust-check.mjs'), 'utf8');
  assert.match(checker, /tuf-js\/dist\/store\.js/); assert.match(checker, /TrustedMetadataStore/);
  const tool = JSON.parse(readFileSync(join(scriptsSource, 'provenance/acquisition-tool/package.json'), 'utf8'));
  assert.equal(tool.private, true);
  for (const [name, version] of Object.entries<string>(tool.dependencies)) assert.match(version, /^\d+\.\d+\.\d+$/, `${name} is pinned exactly`);
  assert.ok(tool.dependencies['tuf-js'] && tool.dependencies['@tufjs/models']);
  const workflows = at('engineering/13-source/github/workflows');
  for (const f of readdirSync(workflows).filter((n) => n.endsWith('.yml'))) assert.doesNotMatch(readFileSync(join(workflows, f), 'utf8'), /acquisition-tool/, `${f} does not install the acquisition tool`);
});

test('GAP2 (DO): the synthetic repository as built checks PASS, so each variant below differs in its one property only', async () => {
  assert.deepEqual(await check(await syntheticTrust()), { outcome: 'PASS', findings: [] });
});
for (const [why, options] of [
  ['snapshot hashes and length of targets.json that match', { snapshotHashes: 'match' }],
  ['timestamp hashes and length of the snapshot that match', { timestampHashes: 'match' }],
  ['a root rotation signed by the previous root and by the new one', { rotation: 'valid' }],
  ['an approved previous timestamp and snapshot with lower versions', { previous: { timestamp: 4, snapshot: 2, targets: 1 } }],
] as const) {
  test(`GAP2 (DO): ${why} is PASS`, async () => {
    assert.deepEqual(await check(await syntheticTrust(options as any)), { outcome: 'PASS', findings: [] });
  });
}
for (const [why, options, pattern] of [
  ['a delegated role whose paths do not cover registry.npmjs.org/keys.json (delegation boundary)', { npmPaths: ['other.example/*'] }, /no role whose delegation covers registry\.npmjs\.org\/keys\.json/],
  ['trusted_root.json signed only by a delegated role whose paths do not cover it (delegation boundary)', { trustedRootIn: 'delegate' }, /no role whose delegation covers trusted_root\.json/],
  ['snapshot hashes of targets.json that do not match (metadata hash where supplied)', { snapshotHashes: 'mismatch' }, /TUF targets/],
  ['timestamp hashes of the snapshot that do not match (metadata hash where supplied)', { timestampHashes: 'mismatch' }, /TUF snapshot/],
  ['a target length other than the pinned file\'s', { targetLength: 'off' }, /TUF target trusted_root\.json/],
  ['a timestamp older than the approved one (rollback)', { previous: { timestamp: 6, snapshot: 2, targets: 1 } }, /TUF timestamp/],
  ['a targets version older than the approved snapshot names (rollback)', { previous: { timestamp: 4, snapshot: 2, targets: 3 } }, /TUF snapshot/],
  ['a root rotation the previous root did not sign', { rotation: 'unsigned-by-previous' }, /TUF root 2/],
] as const) {
  test(`GAP2 (DO): ${why} is FAIL`, async () => {
    const r = await check(await syntheticTrust(options as any));
    assert.equal(r.outcome, 'FAIL', JSON.stringify(r)); assert.ok(r.findings.some((f: string) => pattern.test(f)), JSON.stringify(r.findings));
  });
}

// DO (CPO review of #5291): the rollback history of a refresh is anchored to the trust material approved before it, not to what the new record
// declares. The approved folder is given to the check (acquire.mjs gives it on a refresh; the durable Case reads it from main).
const REFRESH = { previous: { timestamp: 4, snapshot: 2, targets: 1 } } as const;
test('GAP2 (DO): a refresh whose history is the approved material is PASS, and so is the approved material checked against itself', async () => {
  const refresh = await syntheticTrust(REFRESH as any);
  assert.deepEqual(await check(refresh, { approved: approvedOf(refresh) }), { outcome: 'PASS', findings: [] });
  assert.deepEqual(await check(refresh, { approved: refresh }), { outcome: 'PASS', findings: [] });
});
test('GAP2 (DO): a first acquisition, with nothing approved before it, is PASS; one that claims a previous approval is FAIL', async () => {
  assert.deepEqual(await check(await syntheticTrust(), { approved: null }), { outcome: 'PASS', findings: [] });
  const r = await check(await syntheticTrust(REFRESH as any), { approved: null });
  assert.equal(r.outcome, 'FAIL'); assert.ok(r.findings.some((f: string) => /no trust material was approved before/.test(f)), JSON.stringify(r.findings));
});
test('GAP2 (DO): a refresh that omits the approved history is FAIL', async () => {
  const approved = approvedOf(await syntheticTrust(REFRESH as any));
  const r = await check(await syntheticTrust(), { approved });
  assert.equal(r.outcome, 'FAIL'); assert.ok(r.findings.some((f: string) => /omits the history of the approved trust material/.test(f)), JSON.stringify(r.findings));
});
for (const [change, pattern] of [
  ['timestamp', /previous timestamp is not the approved one/],
  ['snapshot', /previous snapshot is not the approved one/],
  ['root', /bootstrap root \(the approved final root\) is not the approved one/],
  ['version', /names the previous approval synthetic previous, not the approved another approval/],
] as const) {
  test(`GAP2 (DO): a refresh whose ${change === 'root' ? 'bootstrap root' : change === 'version' ? 'previous approval' : `previous ${change}`} is not the approved one (substitution) is FAIL`, async () => {
    const refresh = await syntheticTrust(REFRESH as any);
    const r = await check(refresh, { approved: approvedOf(refresh, change) });
    assert.equal(r.outcome, 'FAIL'); assert.ok(r.findings.some((f: string) => pattern.test(f)), JSON.stringify(r.findings));
  });
}
test('GAP2 (DO): an approved folder that was given but is missing or has no readable manifest is FAIL, never a first acquisition', async () => {
  const { mkdtempSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  for (const trust of [await syntheticTrust(), await syntheticTrust(REFRESH as any)]) {
    for (const approved of [join(tmpdir(), 'chg43-no-such-approved-folder'), mkdtempSync(join(tmpdir(), 'chg43-empty-approved-'))]) {
      const r = await check(trust, { approved });
      assert.equal(r.outcome, 'FAIL', JSON.stringify(r)); assert.ok(r.findings.some((f: string) => /has no readable manifest, so the history cannot be anchored/.test(f)), JSON.stringify(r.findings));
    }
  }
});
