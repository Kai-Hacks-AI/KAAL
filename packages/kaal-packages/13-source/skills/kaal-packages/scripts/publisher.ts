import type { ObservedAttestation, TrustedPublisher } from '@kaihacksai/kaal-hosts';

// The correspondence between a descriptive declaration of the trusted publisher and what is observed (CHG30, REQ29). The authorization
// stays descriptive; this table is the one place that says how a provider's description corresponds to observations, and a provider is
// one entry. The evidence is HOSTS': who published the version (`npmUser`), the identifiers npmjs states, and the provenance
// (`observeProvenance`). No free text is interpreted, and the declared provider never selects what counts as evidence for it: the
// evidence is identified first, and the declaration is compared with what it establishes.
type Provider = { npmUser: string; builder: (builder: string) => boolean; workflow: (path: string, declared: string) => boolean };
const PROVIDERS: Record<string, Provider> = {
  'github-actions': {
    npmUser: 'GitHub Actions',
    builder: builder => builder === 'https://github.com/actions/runner' || builder.startsWith('https://github.com/actions/runner/'),
    workflow: (path, declared) => path === `.github/workflows/${declared}`,
  },
};

export type Part = { part: string; declared: unknown; observed: unknown; verdict: 'AGREE' | 'FAIL' | 'UNKNOWN'; reason: string };
export type Evidence = {
  npmUser: string | null;
  trustedPublisher: TrustedPublisher | null;
  // What observeProvenance returned: absent when it was not asked, `attestations` null when the version states none.
  provenance?: { outcome: string; attestations: ObservedAttestation[] | null; reason: string };
};

// Meaningful text: a string that is not empty and not only whitespace (REQ37). Whitespace declares nothing and observes nothing.
export const meaningful = (value: unknown): string | null => (typeof value === 'string' && value.trim() !== '' ? value : null);
const text = meaningful;
// The table's own entries only: a name every object inherits (constructor, toString, __proto__) is not a provider (REQ37).
const providerOf = (name: unknown): Provider | undefined => (typeof name === 'string' && Object.hasOwn(PROVIDERS, name) ? PROVIDERS[name] : undefined);

// A staged release declares the publisher it expects (REQ37): these four parts, each meaningful text, and the provider one of the table's
// own entries. Ship refuses any other declaration before npm is asked, and Confirm of a Ship receipt names every part it lacks UNKNOWN.
export const EXPECTED = ['provider', 'repository', 'workflow', 'ref'] as const;
export function undeclared(declared: unknown): string[] {
  if (declared === undefined || declared === null) return ['trustedPublisher is not declared'];
  if (typeof declared !== 'object' || Array.isArray(declared)) return ['trustedPublisher is not a description of the publisher'];
  const parts = declared as Record<string, unknown>;
  const missing = EXPECTED.filter(key => text(parts[key]) === null).map(key => `trustedPublisher.${key} is not declared as meaningful text`);
  if (text(parts.provider) !== null && providerOf(parts.provider) === undefined) missing.push(`trustedPublisher.provider ${JSON.stringify(parts.provider)} is not a provider the correspondence knows (${Object.keys(PROVIDERS).join(', ')})`);
  return missing;
}

function providerPart(declared: string, evidence: Evidence, builder: string | null): Part {
  const present = [['npmUser', evidence.npmUser], ['builder', builder]].filter((item): item is [string, string] => item[1] !== null);
  const shown = present.map(([source, value]) => `${source} ${value}`).join(', ');
  const base = { part: 'provider', declared, observed: shown === '' ? null : shown };
  if (present.length === 0) return { ...base, verdict: 'UNKNOWN', reason: 'no observation states who published it' };
  const identify = (source: string, value: string) => Object.entries(PROVIDERS).filter(([, entry]) => (source === 'npmUser' ? entry.npmUser === value : entry.builder(value))).map(([name]) => name);
  const entry = providerOf(declared);
  if (entry !== undefined) {
    const off = present.filter(([source, value]) => !identify(source, value).includes(declared));
    return off.length === 0
      ? { ...base, verdict: 'AGREE', reason: 'every observation of the publisher corresponds to the declared provider' }
      : { ...base, verdict: 'FAIL', reason: `${off.map(([source, value]) => `${source} ${value}`).join(', ')} does not correspond to the declared provider` };
  }
  const other = [...new Set(present.flatMap(([source, value]) => identify(source, value)))];
  return other.length > 0
    ? { ...base, verdict: 'FAIL', reason: `the observations establish ${other.join(', ')}, not the declared provider` }
    : { ...base, verdict: 'UNKNOWN', reason: 'the declared provider is not one the correspondence knows, and no observation names a known one' };
}

export function correspond(declared: Record<string, unknown>, evidence: Evidence): Part[] {
  const parts: Part[] = [];
  for (const key of ['id', 'oidcConfigId'] as const) {
    if (declared[key] === undefined) continue;
    const observed = evidence.trustedPublisher?.[key] ?? null;
    parts.push({ part: key, declared: declared[key], observed, verdict: observed === null ? 'UNKNOWN' : observed === declared[key] ? 'AGREE' : 'FAIL', reason: observed === null ? 'not shown by the registry' : observed === declared[key] ? 'equal' : 'differs' });
  }
  const provenance = evidence.provenance;
  const attestations = provenance?.attestations ?? [];
  const stated = attestations.filter(attestation => attestation.publisher !== null);
  // The attestation that is bound to the published artifact is the one that speaks for it; one bound to another artifact is a contradiction.
  const bound = stated.find(attestation => attestation.bound === true);
  const chosen = bound ?? stated[0];
  const builder = text(chosen?.publisher?.builder);
  // Whatever the declaration says, PASS needs provenance that is bound to the published artifact and authentic (REQ29): a declaration
  // that names only a provider, only identifiers, or nothing is not an exemption. Unavailable evidence is UNKNOWN, a rejection is FAIL.
  const none = provenance === undefined || provenance.attestations === null || chosen === undefined;
  if (typeof declared.provider === 'string') parts.push(providerPart(declared.provider, evidence, builder));
  if (none) parts.push({ part: 'provenance', declared: 'bound to the published artifact', observed: null, verdict: 'UNKNOWN', reason: provenance?.reason ?? 'the version states no provenance that names its publisher' });
  else parts.push(chosen.bound === true
    ? { part: 'provenance', declared: 'bound to the published artifact', observed: 'bound', verdict: 'AGREE', reason: 'a subject digest equals the digest of the artifact' }
    : chosen.bound === false
      ? { part: 'provenance', declared: 'bound to the published artifact', observed: 'another artifact', verdict: 'FAIL', reason: 'the provenance names another digest than the published artifact' }
      : { part: 'provenance', declared: 'bound to the published artifact', observed: null, verdict: 'UNKNOWN', reason: 'the provenance names no digest to compare' });
  const authentic = !none && attestations.length > 0 && attestations.every(attestation => attestation.authentic === true);
  const rejected = provenance?.outcome === 'FAIL' || attestations.some(attestation => attestation.authentic === false);
  parts.push({ part: 'authenticity', declared: 'established by a verifier the caller supplies', observed: authentic ? 'established' : rejected ? 'rejected' : null, verdict: authentic ? 'AGREE' : rejected ? 'FAIL' : 'UNKNOWN', reason: authentic ? 'the verifier verified every attestation' : rejected ? 'the verifier rejected the attestation' : 'no verifier established it (none was given, or it could not run), or no provenance is stated' });
  const publisher = chosen?.publisher;
  const table = providerOf(declared.provider);
  const compare = (key: 'repository' | 'workflow' | 'ref', observed: string | null, agrees: (observed: string) => boolean) => {
    if (declared[key] === undefined) return;
    if (observed === null) parts.push({ part: key, declared: declared[key], observed: null, verdict: 'UNKNOWN', reason: 'no observation states it' });
    else parts.push({ part: key, declared: declared[key], observed, verdict: agrees(observed) ? 'AGREE' : 'FAIL', reason: agrees(observed) ? 'corresponds' : 'differs' });
  };
  compare('repository', text(publisher?.repository), observed => observed === declared.repository);
  compare('ref', text(publisher?.ref), observed => observed === declared.ref);
  if (declared.workflow !== undefined) {
    const path = text(publisher?.path);
    if (table === undefined && path !== null) parts.push({ part: 'workflow', declared: declared.workflow, observed: path, verdict: 'UNKNOWN', reason: 'the declared provider has no correspondence for a workflow' });
    else compare('workflow', path, observed => table !== undefined && typeof declared.workflow === 'string' && table.workflow(observed, declared.workflow));
  }
  return parts;
}
