/*---
id: TC796
guid: 30032282-ced8-4189-9d77-b8696dec9da7
verifies: [3c6cba2e-d24d-4a79-b198-9b6a7b7edb0d]
---*/
// Change Test Case of CHG81: it dies with the Change. A guard: the verdicts CHG80 recorded for contradicted facts (FAIL) and missing evidence (UNKNOWN) must not move when the stopgap is retired. GREEN today by design.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PUBLISH, SLSA, confirmRun, recordedDocument, sri, statementOf, withStatement } from '../../CHG80/gaps/demonstration.fixture.ts';

const another = Buffer.from('another artifact than the recorded candidate');
const document = JSON.parse(recordedDocument);
const altered = JSON.parse(recordedDocument); const slsa = altered.attestations.find((a: any) => a.predicateType === SLSA);
slsa.bundle = withStatement(slsa.bundle, { ...statementOf(slsa.bundle), predicate: { ...statementOf(slsa.bundle).predicate, extra: 1 } });
const one = { ...document, attestations: document.attestations.filter((a: any) => a.predicateType === SLSA) };
const none = { ...document, attestations: [] };

const fails: [string, any][] = [
  ['other bytes on the registry than the receipt names', { registryBytes: Buffer.from('other bytes') }],
  ['another artifact: authentic but not bound', { integrity: sri(another), registryBytes: another }],
  ['a dispatched commit that differs from the commit P names', { dispatched: 'e'.repeat(40) }],
  ['an altered bundle', { document: JSON.stringify(altered) }],
  ['the dist-tag the authorization names points elsewhere (a good P)', { distTags: { next: '9.9.9' } }],
  ['no stage receipt', { noReceipt: true }],
];
for (const [what, s] of fails) test(`GAP2: ${what} stays FAIL`, { timeout: 300000 }, async () => { assert.equal((await confirmRun(s)).overall, 'FAIL'); });

const unknown: [string, any][] = [
  ['expired trust material', { at: '2999-01-01T00:00:00Z' }],
  ['one of the two attestations missing', { document: JSON.stringify(one) }],
  ['no attestation stated at all', { document: JSON.stringify(none) }],
  ['the verifier not installed', { verifierInstalled: false }],
  ['an unreadable registry', { unreachable: true }],
];
for (const [what, s] of unknown) test(`GAP2: ${what} stays UNKNOWN, never PASS`, { timeout: 300000 }, async () => { const r = await confirmRun(s); assert.equal(r.overall, 'UNKNOWN', r.reason); assert.ok(PUBLISH); });
