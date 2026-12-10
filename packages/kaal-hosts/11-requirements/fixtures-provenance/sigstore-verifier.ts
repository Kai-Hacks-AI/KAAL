// A real attestation verifier for the Cases, built from the Sigstore libraries (development dependencies only) and two pinned, recorded fixtures: the public-good Sigstore trusted root and npm's registry keys, both as shipped in @sigstore/tuf's seeds on 2026-12-10. Nothing is fetched, so the Cases run offline.
// HOSTS ships none of this: a consumer that wants `authentic: true` brings its own verifier, of this shape.
import { createPublicKey } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { bundleFromJSON } from '@sigstore/bundle';
import { TrustedRoot } from '@sigstore/protobuf-specs';
import { Verifier, toSignedEntity, toTrustMaterial } from '@sigstore/verify';

const fixture = (name: string) => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));

export function sigstoreVerifier(options: { withheldRoot?: boolean } = {}) {
  return async (bundle: unknown): Promise<{ verified: boolean; statement?: unknown }> => {
    if (options.withheldRoot) throw new Error('the trusted root is withheld');
    const keys = fixture('npm-registry-keys.json').keys.filter((k: any) => k.keyUsage === 'npm:attestations');
    const finder = (hint: string) => {
      const found = keys.find((k: any) => k.keyId === hint);
      if (!found) throw new Error(`key not found: ${hint}`);
      const start = new Date(found.publicKey.validFor.start);
      const end = found.publicKey.validFor.end ? new Date(found.publicKey.validFor.end) : undefined;
      return { publicKey: createPublicKey({ key: Buffer.from(found.publicKey.rawBytes, 'base64'), format: 'der', type: 'spki' }), validFor: (d: Date) => d >= start && (end === undefined || d <= end) };
    };
    const material = toTrustMaterial(TrustedRoot.fromJSON(fixture('sigstore-trusted-root.json')), finder as any);
    let entity;
    try { entity = toSignedEntity(bundleFromJSON(bundle as any)); } catch { return { verified: false }; }
    try { new Verifier(material).verify(entity); } catch { return { verified: false }; }
    const payload = (bundle as any).dsseEnvelope.payload as string;
    return { verified: true, statement: JSON.parse(Buffer.from(payload, 'base64').toString('utf8')) };
  };
}
