/*---
id: TC774
guid: 27b7f9eb-2649-460c-95d0-6a68cb19df68
verifies: [cdbd3bd8-6665-488f-bd0d-331792bf22ee]
---*/
// Change Test Case of CHG62 (amendment 3): it dies with the Change. The real `# tag-confirm-begin` block of the workflow source runs on a recorded
// HOSTS observation, in the shape `observeProvenance` returns (REQ22, CHG26 and CHG28: outcome, diagnostics, detail.provenance.attestations[] with
// bound, authentic and source). The block reads that result as the contract states it, in the order GAP9 gives, and resolves no git relation of
// its own. The attestation shapes follow npm's real pair (HOSTS CHG26 fixture sigstore-2.3.1): a publish attestation that states no source, and an
// SLSA provenance that states the commit. The observation is recorded, so the environment is faked and the behaviour is not.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const wfFile = new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url);
const y = () => readFileSync(wfFile, 'utf8');
const cut = (begin: string, end: string) => {
  const w = y(); const a = w.indexOf(begin), b = w.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `${begin} to ${end} is found in the workflow source`);
  return w.slice(w.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
const M = 'a'.repeat(40), D = 'd'.repeat(40), OTHER = 'e'.repeat(40);
// npm's SLSA provenance: it states the source commit.
const slsa = (over: Record<string, unknown> = {}) => ({ predicateType: 'https://slsa.dev/provenance/v1', subjects: [], bound: true, publisher: { repository: 'Kai-Hacks-AI/KAAL', path: '.github/workflows/kaal-publishing.yml', ref: 'refs/heads/main', builder: null }, source: { uri: 'git+https://github.com/Kai-Hacks-AI/KAAL@refs/heads/main', commit: D, invocation: 'run' }, authentic: true, unverified: false, ...over });
// npm's publish attestation: bound to the tarball, and it states no source (HOSTS reports source: null).
const publish = (over: Record<string, unknown> = {}) => ({ predicateType: 'https://github.com/npm/attestation/tree/main/specs/publish/v0.1', subjects: [], bound: true, publisher: null, source: null, authentic: true, unverified: false, ...over });
const observed = (outcome: string | undefined, attestations: unknown[] | null, diagnostics: unknown[] = []) => ({ ...(outcome === undefined ? {} : { outcome }), diagnostics, detail: { name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0', provenance: attestations === null ? null : { url: 'https://registry.npmjs.org/-/npm/v1/attestations/x', attestations } } });
const outputs = (file: string) => { try { return Object.fromEntries(readFileSync(file, 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)])); } catch { return {}; } };
const confirm = (observation: unknown | undefined, dispatched = D) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg62-a3c-'));
  const file = join(dir, 'provenance.json');
  if (observation !== undefined) writeFileSync(file, typeof observation === 'string' ? observation : JSON.stringify(observation));
  const r = spawnSync('bash', ['-e', '-c', cut('# tag-confirm-begin', '# tag-confirm-end')], { cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH, MODE: 'confirm', PACKAGE: 'packages/kaal-x', GITHUB_STEP_SUMMARY: join(dir, 'summary.md'), GITHUB_OUTPUT: join(dir, 'output.txt'), AUTHORIZED_SOURCE: M, DISPATCHED_REVISION: dispatched, PROVENANCE_OBSERVATION: file, HOME: dir } });
  let summary = ''; try { summary = readFileSync(join(dir, 'summary.md'), 'utf8'); } catch { /* none */ }
  return { status: r.status, text: r.stderr + r.stdout + summary, verdict: outputs(join(dir, 'output.txt')).verdict };
};
const expect = (r: ReturnType<typeof confirm>, v: 'PASS' | 'FAIL' | 'UNKNOWN') => {
  assert.equal(r.verdict, v, r.text);
  // Amendment 4 (GAP10): the block reports every verdict and exits 0; the step that always runs decides (GAP7).
  assert.equal(r.status, 0, r.text); if (v !== 'PASS') assert.match(r.text, new RegExp(v));
};

test("GAP9: npm's pair, both authentic and bound, with the SLSA commit equal to the recorded D, passes though D differs from M", () => {
  expect(confirm(observed('PASS', [publish(), slsa()])), 'PASS');
});
test('GAP9: a source commit other than the recorded D is a FAIL naming M, D and P', () => {
  const r = confirm(observed('PASS', [publish(), slsa({ source: { uri: null, commit: OTHER, invocation: null } })]));
  expect(r, 'FAIL'); assert.ok(r.text.includes(M) && r.text.includes(D) && r.text.includes(OTHER), r.text);
});

// Step 2: HOSTS' FAIL, or any rejection, is FAIL whatever else the observation holds.
for (const [why, obs] of [
  ['an overall FAIL that contains an apparently valid attestation', observed('FAIL', [publish(), slsa()], [{ code: 'version-absent', message: 'absent' }])],
  ['an attestation the verifier rejected, beside a valid one', observed('FAIL', [publish(), slsa({ authentic: false, unverified: true })], [{ code: 'provenance-not-authentic', message: 'rejected' }])],
  ['a rejection inside an observation that says UNKNOWN (a rejection stays FAIL)', observed('UNKNOWN', [publish({ authentic: null, unverified: true }), slsa({ authentic: false, unverified: true })])],
] as const) {
  test(`GAP9: ${why} is FAIL`, () => { expect(confirm(obs), 'FAIL'); });
}

// Step 3: anything but HOSTS' PASS is UNKNOWN, even beside an apparently valid attestation; unverified claims decide nothing.
for (const [why, obs] of [
  ['an overall UNKNOWN that contains an apparently valid attestation', observed('UNKNOWN', [publish(), slsa()], [{ code: 'authenticity-not-established', message: 'x' }])],
  ['authenticity not established (no verifier, authentic null)', observed('UNKNOWN', [publish({ authentic: null, unverified: true }), slsa({ authentic: null, unverified: true })])],
  ['an unverified attestation that claims another commit', observed('UNKNOWN', [slsa({ authentic: null, unverified: true, source: { uri: null, commit: OTHER, invocation: null } })])],
  ['an unverified attestation that claims it is not bound', observed('UNKNOWN', [slsa({ authentic: null, unverified: true, bound: false })])],
  ['an outcome the contract does not give for a verdict (ERROR)', observed('ERROR', [publish(), slsa()])],
  ['an observation without an outcome', observed(undefined, [publish(), slsa()])],
  ['an observation HOSTS could not make', observed('UNKNOWN', null, [{ code: 'registry-unreachable', message: 'down' }])],
] as const) {
  test(`GAP9: ${why} is UNKNOWN, never a pass`, () => { expect(confirm(obs), 'UNKNOWN'); });
}

// Step 4: a PASS with nothing to judge, or that contradicts itself, is UNKNOWN.
for (const [why, obs] of [
  ['a PASS that states no attestation', observed('PASS', null)],
  ['a PASS whose attestation list is empty', observed('PASS', [])],
  ['a PASS that contains an attestation not established as authentic', observed('PASS', [publish(), slsa({ authentic: null, unverified: true })])],
] as const) {
  test(`GAP9: ${why} is UNKNOWN`, () => { expect(confirm(obs), 'UNKNOWN'); });
}

// Step 5: binding and conflicting commits among authentic attestations are FAIL, and every attestation must be bound.
for (const [why, obs] of [
  ["an authentic attestation not bound to the receipt's integrity, beside a bound one", observed('PASS', [publish({ bound: false }), slsa()])],
  ['two source-stating attestations that name different commits', observed('PASS', [slsa(), slsa({ source: { uri: null, commit: OTHER, invocation: null } })])],
  ['a conflict of commits beside an attestation whose binding is unknown (the contradiction is not hidden)', observed('PASS', [publish({ bound: null }), slsa(), slsa({ source: { uri: null, commit: OTHER, invocation: null } })])],
] as const) {
  test(`GAP9: ${why} is FAIL`, () => { expect(confirm(obs), 'FAIL'); });
}

// Step 6: insufficient evidence among authentic attestations is UNKNOWN.
for (const [why, obs] of [
  ['an attestation that states no sha512, so its binding is not known', observed('PASS', [publish({ bound: null }), slsa()])],
  ['only attestations that state no source (a HOSTS before CHG28, or only the publish attestation)', observed('PASS', [publish(), slsa({ source: null })])],
  ['a source stated without a commit, beside one that states D', observed('PASS', [slsa(), slsa({ source: { uri: 'git+https://x', commit: null, invocation: null } })])],
  ['a source commit that is not a full commit', observed('PASS', [slsa({ source: { uri: null, commit: 'd'.repeat(12), invocation: null } })])],
] as const) {
  test(`GAP9: ${why} is UNKNOWN`, () => { expect(confirm(obs), 'UNKNOWN'); });
}

// Step 1.
for (const [why, obs, d] of [
  ['an observation file that is not JSON', 'not json', D],
  ['no observation at all', undefined, D],
  ['a recorded D that is not a full commit', observed('PASS', [publish(), slsa()]), ''],
] as const) {
  test(`GAP9: ${why} is UNKNOWN`, () => { expect(confirm(obs, d), 'UNKNOWN'); });
}

test('GAP9: the block resolves no git relation of its own', () => {
  assert.doesNotMatch(cut('# tag-confirm-begin', '# tag-confirm-end'), /\bgit\b/);
});
test("GAP9: P comes from HOSTS' observeProvenance in an earlier Confirm step, never set empty by the workflow", () => {
  const w = y(); const obs = w.indexOf('observeProvenance'), block = w.indexOf('# tag-confirm-begin');
  assert.ok(obs > 0 && obs < block, 'observeProvenance is called before the relation block');
  assert.doesNotMatch(w, /echo "provenance=" >>/);
});

// The verdict reaches the overall verdict through GAP7 with its name: FAIL stays FAIL, UNKNOWN stays UNKNOWN, a missing verdict is UNKNOWN.
const overall = (outcome: string, verdict?: string) => {
  const d = mkdtempSync(join(tmpdir(), 'chg62-a3v-'));
  const r = spawnSync('bash', ['-e', '-c', cut('# relation-verdict-begin', '# relation-verdict-end')], { cwd: d, encoding: 'utf8', env: { PATH: process.env.PATH ?? '', RELATION_OUTCOME: outcome, ...(verdict === undefined ? {} : { RELATION_VERDICT: verdict }), GITHUB_STEP_SUMMARY: join(d, 's.md') } });
  let s = ''; try { s = readFileSync(join(d, 's.md'), 'utf8'); } catch { /* none */ }
  return { status: r.status, text: r.stderr + r.stdout + s };
};
test('GAP9 through GAP7: a successful step with the verdict PASS passes Confirm', () => { assert.equal(overall('success', 'PASS').status, 0); });
test('GAP9 through GAP7: a FAIL verdict fails Confirm and is named FAIL', () => { const r = overall('failure', 'FAIL'); assert.notEqual(r.status, 0); assert.match(r.text, /FAIL/); assert.doesNotMatch(r.text, /UNKNOWN/); });
test('GAP9 through GAP7: an UNKNOWN verdict fails Confirm and is named UNKNOWN, not FAIL', () => { const r = overall('failure', 'UNKNOWN'); assert.notEqual(r.status, 0); assert.match(r.text, /UNKNOWN/); assert.doesNotMatch(r.text, /\bFAIL\b/); });
test('GAP9 through GAP7: a successful step without a verdict is UNKNOWN, never PASS', () => { const r = overall('success'); assert.notEqual(r.status, 0); assert.match(r.text, /UNKNOWN/); });
test('GAP9 through GAP7: a verdict PASS from a step that did not succeed is never PASS', () => { const r = overall('failure', 'PASS'); assert.notEqual(r.status, 0); });
test('GAP9 through GAP7: the step that always runs reads the verdict output of the relation step', () => {
  assert.match(y(), /RELATION_VERDICT: \$\{\{ steps\.relation\.outputs\.verdict \}\}/);
});
