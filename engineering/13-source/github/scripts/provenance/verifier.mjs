// Engineering's one provenance verifier (engineering/CHG43): HOSTS' ProvenanceVerifier contract, `bundle => { verified, statement }`.
// It judges npm's two attestations by their own rules, offline, against the pinned trust material in ./trust:
//   SLSA provenance: the Fulcio certificate chain and the Rekor entry, and the GitHub Actions OIDC issuer;
//   npm publish attestation: npm's registry attestation key, valid when it signed, and the Rekor entry.
// `{ verified: false }` is evidence that contradicts (HOSTS: FAIL). A throw is no judgement (HOSTS: UNKNOWN): material that is missing, expired,
// altered or that does not hold the key, authority or log of the bundle; an unknown kind; anything but a Sigstore verification failure.
// It answers authenticity only: what the statement is about, and which commit it names, are HOSTS' and the relation's to judge.
// The Sigstore libraries are imported when a bundle is judged, so `status` and a missing install never load them.
import { X509Certificate, createPublicKey } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const SLSA = 'https://slsa.dev/provenance/v1';
export const PUBLISH = 'https://github.com/npm/attestation/tree/main/specs/publish/v0.1';
export const GITHUB_ACTIONS_ISSUER = 'https://token.actions.githubusercontent.com';
const DEFAULT_TRUST = fileURLToPath(new URL('./trust/', import.meta.url));
const DAY = 86_400_000;

export class CannotJudge extends Error { constructor(message) { super(message); this.name = 'CannotJudge'; } }

async function libraries() {
  try {
    const [verify, bundle, specs, foundation] = await Promise.all([import('@sigstore/verify'), import('@sigstore/bundle'), import('@sigstore/protobuf-specs'), import('@kaihacksai/kaal-foundation/sha256')]);
    return { verify, bundle, specs, sha256: foundation.sha256 };
  } catch (e) { throw new CannotJudge(`the verifier's pinned dependencies are not installed: ${e.message}`); }
}

// The manifest's own rules: at most `maxAgeDays` after retrieval, never later than an authoritative expiry recorded with the material.
function readManifest(trustDir) {
  const file = `${trustDir}/manifest.json`;
  if (!existsSync(file)) throw new CannotJudge(`the trust manifest is missing (${file})`);
  let m; try { m = JSON.parse(readFileSync(file, 'utf8')); } catch { throw new CannotJudge('the trust manifest is not readable'); }
  const retrieved = Date.parse(m.retrieved), expires = Date.parse(m.expires);
  if (!Number.isFinite(retrieved) || !Number.isFinite(expires)) throw new CannotJudge('the trust manifest states no retrieval or expiry date');
  if (m.maxAgeDays !== 90 || expires > retrieved + 90 * DAY) throw new CannotJudge('the trust manifest claims an expiry more than 90 days after retrieval');
  if (!Array.isArray(m.authoritativeExpiries) || m.authoritativeExpiries.length === 0) throw new CannotJudge('the trust manifest records no authoritative expiry');
  for (const a of m.authoritativeExpiries) if (!(expires <= Date.parse(a.expires))) throw new CannotJudge(`the trust manifest claims an expiry later than the authoritative ${a.source}`);
  return { ...m, retrievedAt: retrieved, expiresAt: expires };
}

export function trustStatus({ trustDir = DEFAULT_TRUST, now = () => new Date() } = {}) {
  try {
    const m = readManifest(trustDir);
    if (now().getTime() < m.retrievedAt) return { outcome: 'UNKNOWN', version: m.version, retrieved: m.retrieved, expires: m.expires, daysRemaining: null, refreshDue: true, expired: null, reason: `the trust material is dated in the future: retrieved ${m.retrieved}` };
    const left = m.expiresAt - now().getTime();
    const expired = left <= 0;
    const daysRemaining = Math.max(0, Math.floor(left / DAY));
    const refreshDue = expired || left <= (m.refreshDueDays ?? 30) * DAY;
    return { outcome: expired ? 'UNKNOWN' : 'PASS', version: m.version, retrieved: m.retrieved, expires: m.expires, daysRemaining, refreshDue, expired, reason: expired ? `the trust material expired on ${m.expires}` : refreshDue ? `refresh due: ${daysRemaining} days remain` : `${daysRemaining} days remain` };
  } catch (e) {
    return { outcome: 'UNKNOWN', version: null, retrieved: null, expires: null, daysRemaining: null, refreshDue: true, expired: null, reason: e.message };
  }
}

async function loadTrust(trustDir, now, sha256) {
  const m = readManifest(trustDir);
  if (now().getTime() < m.retrievedAt) throw new CannotJudge(`the trust material is dated in the future: retrieved ${m.retrieved}`);
  if (now().getTime() >= m.expiresAt) throw new CannotJudge(`the trust material expired on ${m.expires}`);
  const read = {};
  for (const name of ['trusted-root.json', 'npm-keys.json']) {
    const entry = (m.files ?? []).find((f) => f.name === name);
    if (!entry) throw new CannotJudge(`the trust manifest does not record ${name}`);
    if (!existsSync(`${trustDir}/${name}`)) throw new CannotJudge(`the trust material ${name} is missing`);
    const bytes = readFileSync(`${trustDir}/${name}`);
    if (sha256(bytes) !== entry.sha256) throw new CannotJudge(`the trust material ${name} does not have the digest its manifest records`);
    read[name] = JSON.parse(bytes.toString('utf8'));
  }
  return { root: read['trusted-root.json'], keys: read['npm-keys.json'].keys ?? [] };
}

const decode = (bundle) => {
  try { const s = JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8')); return s && typeof s === 'object' ? s : undefined; } catch { return undefined; }
};
const der = (b64) => new X509Certificate(Buffer.from(b64, 'base64'));

export function createProvenanceVerifier({ trustDir = DEFAULT_TRUST, now = () => new Date(), issuer = GITHUB_ACTIONS_ISSUER } = {}) {
  return async (bundle) => {
    const statement = bundle && typeof bundle === 'object' ? decode(bundle) : undefined;
    if (statement === undefined) return { verified: false };
    const kind = statement.predicateType;
    if (kind !== SLSA && kind !== PUBLISH) throw new CannotJudge(`a statement of the kind ${kind} is not judged`);
    const lib = await libraries();
    const trust = await loadTrust(trustDir, now, lib.sha256);
    const material = bundle.verificationMaterial ?? {};
    const leaf = material.x509CertificateChain?.certificates?.[0]?.rawBytes ?? material.certificate?.rawBytes;
    const hint = material.publicKey?.hint;
    // Each kind is signed with its own material; the other kind's material contradicts the statement.
    if (kind === SLSA ? (!leaf || hint) : (!hint || leaf)) return { verified: false };
    // What the snapshot does not hold, it cannot judge: a newer log, authority or key is not a forgery.
    const logs = new Set((trust.root.tlogs ?? []).map((t) => t.logId?.keyId));
    for (const entry of material.tlogEntries ?? []) if (!logs.has(entry.logId?.keyId)) throw new CannotJudge('the snapshot holds no Rekor log of the bundle\'s entry');
    if (kind === SLSA) {
      let issuerName; try { issuerName = der(leaf).issuer; } catch { return { verified: false }; }
      const held = (trust.root.certificateAuthorities ?? []).some((ca) => (ca.certChain?.certificates ?? []).some((c) => { try { return der(c.rawBytes).subject === issuerName; } catch { return false; } }));
      if (!held) throw new CannotJudge('the snapshot holds no authority that issued the certificate');
    }
    const attestationKeys = trust.keys.filter((k) => k.keyUsage === 'npm:attestations');
    if (kind === PUBLISH && !attestationKeys.some((k) => k.keyId === hint)) throw new CannotJudge(`the snapshot holds no npm attestation key ${hint}`);
    const finder = (id) => {
      const found = attestationKeys.find((k) => k.keyId === id);
      if (!found) throw new lib.verify.VerificationError({ code: 'PUBLIC_KEY_ERROR', message: `key not found: ${id}` });
      const start = new Date(found.publicKey.validFor.start);
      const end = found.publicKey.validFor.end ? new Date(found.publicKey.validFor.end) : undefined;
      return { publicKey: createPublicKey({ key: Buffer.from(found.publicKey.rawBytes, 'base64'), format: 'der', type: 'spki' }), validFor: (d) => d >= start && (end === undefined || d <= end) };
    };
    let entity;
    try { entity = lib.verify.toSignedEntity(lib.bundle.bundleFromJSON(bundle)); } catch { return { verified: false }; }
    try {
      const trustMaterial = lib.verify.toTrustMaterial(lib.specs.TrustedRoot.fromJSON(trust.root), finder);
      new lib.verify.Verifier(trustMaterial).verify(entity, kind === SLSA ? { extensions: { issuer } } : undefined);
    } catch (e) {
      if (e instanceof lib.verify.VerificationError || e instanceof lib.verify.PolicyError) return { verified: false };
      throw new CannotJudge(`the verifier could not judge: ${e.message}`);
    }
    return { verified: true, statement };
  };
}

export const provenanceVerifier = createProvenanceVerifier();

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1] && process.argv[2] === 'status') {
  const at = process.argv.indexOf('--now');
  const now = at > 0 ? new Date(process.argv[at + 1]) : new Date();
  console.log(JSON.stringify(trustStatus({ now: () => now })));
}
