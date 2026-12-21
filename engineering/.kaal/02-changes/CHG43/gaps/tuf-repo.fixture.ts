// Shared by TC780 (CHG43 DO, review of #5290): it dies with the Change. A synthetic TUF repository in Sigstore's shape (root, timestamp,
// snapshot, targets signing trusted_root.json, a delegated registry.npmjs.org role signing registry.npmjs.org/keys.json), signed with keys made
// here (ECDSA P-256) through the TUF reference models (@tufjs/models of the installed acquisition tool), written as a trust folder with its
// acquisition evidence and manifest. Each option changes one property with every signature still valid, so the check is shown to judge that
// property itself: delegation boundaries, metadata hashes and lengths where supplied, target lengths, rollback, and root rotation.
import { generateKeyPairSync, randomBytes, sign } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { installed, sha256Of } from './provenance.fixture.ts';

export type Synthetic = {
  npmPaths?: string[];                       // the delegated role's paths (default: registry.npmjs.org/*)
  trustedRootIn?: 'targets' | 'delegate';    // which role signs trusted_root.json
  snapshotHashes?: 'none' | 'match' | 'mismatch';   // hashes and length of targets.json in the snapshot
  timestampHashes?: 'none' | 'match' | 'mismatch';  // hashes and length of the snapshot in the timestamp
  targetLength?: 'match' | 'off';
  previous?: { timestamp: number; snapshot: number; targets: number } | null;  // the approved timestamp and snapshot versions, and the targets version that snapshot names
  rotation?: 'none' | 'valid' | 'unsigned-by-previous';
};

const AT = '2026-12-20T00:00:00.000Z';
const DAY = 86_400_000;
const key = () => {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const id = randomBytes(32).toString('hex');
  return { id, privateKey, json: { keytype: 'ecdsa', scheme: 'ecdsa-sha2-nistp256', keyval: { public: publicKey.export({ type: 'spki', format: 'pem' }).toString() } } };
};

export async function syntheticTrust(o: Synthetic = {}): Promise<string> {
  const { verifier } = installed();
  const require = createRequire(join(verifier, 'acquisition-tool/package.json'));
  const { Metadata, MetadataKind, Signature } = require('@tufjs/models');
  const signed = (kind: string, body: object, signers: ReturnType<typeof key>[]) => {
    const md = Metadata.fromJSON(kind, { signed: body, signatures: [] });
    for (const k of signers) md.sign((data: Buffer) => new Signature({ keyID: k.id, sig: sign('sha256', data, k.privateKey).toString('hex') }));
    return Buffer.from(JSON.stringify(md.toJSON()));
  };
  const rootKeyA = key(), rootKeyB = key(), ts = key(), snap = key(), tgt = key(), npm = key();
  const roleKeys = (rootKey: ReturnType<typeof key>) => ({
    keys: Object.fromEntries([rootKey, ts, snap, tgt].map((k) => [k.id, k.json])),
    roles: { root: { keyids: [rootKey.id], threshold: 1 }, timestamp: { keyids: [ts.id], threshold: 1 }, snapshot: { keyids: [snap.id], threshold: 1 }, targets: { keyids: [tgt.id], threshold: 1 } },
  });
  const rootBody = (version: number, rootKey: ReturnType<typeof key>) => ({ _type: 'root', spec_version: '1.0', version, expires: '2028-01-01T00:00:00Z', consistent_snapshot: true, ...roleKeys(rootKey) });
  const files: Record<string, Buffer> = {};
  const roots = [1];
  files['acquisition/1.root.json'] = signed(MetadataKind.Root, rootBody(1, rootKeyA), [rootKeyA]);
  if (o.rotation && o.rotation !== 'none') {
    roots.push(2);
    files['acquisition/2.root.json'] = signed(MetadataKind.Root, rootBody(2, rootKeyB), o.rotation === 'valid' ? [rootKeyA, rootKeyB] : [rootKeyB]);
  }
  const verifierTrust = join(verifier, 'trust');
  files['trusted-root.json'] = readFileSync(join(verifierTrust, 'trusted-root.json'));
  files['npm-keys.json'] = readFileSync(join(verifierTrust, 'npm-keys.json'));
  const fileInfo = async (b: Buffer, length = b.length) => ({ length, hashes: { sha256: await sha256Of(b) } });
  const npmTargets: Record<string, unknown> = { 'registry.npmjs.org/keys.json': await fileInfo(files['npm-keys.json']) };
  const topTargets: Record<string, unknown> = {};
  const rootInfo = await fileInfo(files['trusted-root.json'], files['trusted-root.json'].length + (o.targetLength === 'off' ? 1 : 0));
  if (o.trustedRootIn === 'delegate') npmTargets['trusted_root.json'] = rootInfo; else topTargets['trusted_root.json'] = rootInfo;
  const TARGETS = 2, NPM = 1, SNAPSHOT = 3, TIMESTAMP = 5;
  files[`acquisition/${TARGETS}.targets.json`] = signed(MetadataKind.Targets, { _type: 'targets', spec_version: '1.0', version: TARGETS, expires: '2029-01-01T00:00:00Z', targets: topTargets,
    delegations: { keys: { [npm.id]: npm.json }, roles: [{ name: 'registry.npmjs.org', keyids: [npm.id], threshold: 1, terminating: true, paths: o.npmPaths ?? ['registry.npmjs.org/*'] }] } }, [tgt]);
  files[`acquisition/${NPM}.registry.npmjs.org.json`] = signed(MetadataKind.Targets, { _type: 'targets', spec_version: '1.0', version: NPM, expires: '2027-01-31T00:00:00Z', targets: npmTargets }, [npm]);
  const metaOf = async (b: Buffer, mode: Synthetic['snapshotHashes'] | undefined) => mode === 'match' ? { length: b.length, hashes: { sha256: await sha256Of(b) } } : mode === 'mismatch' ? { length: b.length, hashes: { sha256: '0'.repeat(64) } } : {};
  const snapshotBody = async (version: number, targets: number) => ({ _type: 'snapshot', spec_version: '1.0', version, expires: '2030-01-01T00:00:00Z',
    meta: { 'targets.json': { version: targets, ...(await metaOf(files[`acquisition/${TARGETS}.targets.json`], targets === TARGETS ? o.snapshotHashes : 'none')) }, 'registry.npmjs.org.json': { version: NPM } } });
  files[`acquisition/${SNAPSHOT}.snapshot.json`] = signed(MetadataKind.Snapshot, await snapshotBody(SNAPSHOT, TARGETS), [snap]);
  const timestampBody = async (version: number, snapshot: number, b?: Buffer) => ({ _type: 'timestamp', spec_version: '1.0', version, expires: '2026-12-27T00:00:00Z',
    meta: { 'snapshot.json': { version: snapshot, ...(b ? await metaOf(b, o.timestampHashes) : {}) } } });
  files['acquisition/timestamp.json'] = signed(MetadataKind.Timestamp, await timestampBody(TIMESTAMP, SNAPSHOT, files[`acquisition/${SNAPSHOT}.snapshot.json`]), [ts]);
  if (o.previous) {
    files['acquisition/previous/snapshot.json'] = signed(MetadataKind.Snapshot, await snapshotBody(o.previous.snapshot, o.previous.targets), [snap]);
    files['acquisition/previous/timestamp.json'] = signed(MetadataKind.Timestamp, await timestampBody(o.previous.timestamp, o.previous.snapshot), [ts]);
  }
  const record = { repository: 'synthetic', acquiredAt: AT, bootstrap: { source: 'synthetic root v1', version: 1, sha256: await sha256Of(files['acquisition/1.root.json']) }, roots, snapshot: SNAPSHOT, targets: TARGETS, npm: NPM,
    freshness: { timestamp: '2026-12-27T00:00:00Z', snapshot: '2030-01-01T00:00:00Z' }, previous: o.previous ? { version: 'synthetic previous' } : null };
  files['acquisition/acquisition.json'] = Buffer.from(JSON.stringify(record, null, 2));
  const finalRoot = roots[roots.length - 1];
  const authorities = [[`TUF root.json v${finalRoot}`, '2028-01-01T00:00:00Z'], [`TUF targets.json v${TARGETS}`, '2029-01-01T00:00:00Z'], [`TUF registry.npmjs.org.json v${NPM}`, '2027-01-31T00:00:00Z']];
  const manifest = { version: 'synthetic', retrieved: AT, expires: new Date(Math.min(Date.parse(AT) + 90 * DAY, ...authorities.map(([, e]) => Date.parse(e)))).toISOString(), maxAgeDays: 90, refreshDueDays: 30,
    authoritativeExpiries: authorities.map(([source, expires]) => ({ source, expires })),
    files: await Promise.all(Object.entries(files).map(async ([name, b]) => ({ name, source: 'synthetic', sha256: await sha256Of(b) }))) };
  const dir = join(mkdtempSync(join(tmpdir(), 'chg43-tuf-')), 'trust');
  for (const [name, b] of Object.entries(files)) { mkdirSync(join(dir, name, '..'), { recursive: true }); writeFileSync(join(dir, name), b); }
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  return dir;
}

// The trust folder approved before a synthetic refresh: its final root is the refresh's bootstrap root, and its timestamp and snapshot are the
// refresh's previous timestamp and snapshot. `change` alters one of them, as a refresh that substitutes its history would show.
export function approvedOf(refresh: string, change?: 'timestamp' | 'snapshot' | 'root' | 'version'): string {
  const dir = join(mkdtempSync(join(tmpdir(), 'chg43-approved-')), 'trust');
  mkdirSync(join(dir, 'acquisition'), { recursive: true });
  const altered = (b: Buffer, what: string) => change === what ? Buffer.concat([b, Buffer.from('\n')]) : b;
  writeFileSync(join(dir, 'acquisition/1.root.json'), altered(readFileSync(join(refresh, 'acquisition/1.root.json')), 'root'));
  writeFileSync(join(dir, 'acquisition/timestamp.json'), altered(readFileSync(join(refresh, 'acquisition/previous/timestamp.json')), 'timestamp'));
  writeFileSync(join(dir, 'acquisition/2.snapshot.json'), altered(readFileSync(join(refresh, 'acquisition/previous/snapshot.json')), 'snapshot'));
  writeFileSync(join(dir, 'acquisition/acquisition.json'), JSON.stringify({ roots: [1], snapshot: 2 }));
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ version: change === 'version' ? 'another approval' : 'synthetic previous' }));
  return dir;
}
