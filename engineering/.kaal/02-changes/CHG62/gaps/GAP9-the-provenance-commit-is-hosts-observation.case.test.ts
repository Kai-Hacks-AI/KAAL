/*---
id: TC774
guid: 27b7f9eb-2649-460c-95d0-6a68cb19df68
verifies: [cdbd3bd8-6665-488f-bd0d-331792bf22ee]
---*/
// Change Test Case of CHG62 (amendment 3): it dies with the Change. The real `# tag-confirm-begin` block of the workflow source runs on a recorded
// HOSTS observation, in the shape `observeProvenance` returns (REQ22, CHG26 and CHG28: outcome, diagnostics, detail.provenance.attestations[] with
// bound, authentic and source.commit). P is read from that observation only, and compared with D as the staging run recorded it; the block resolves
// no git relation of its own. The observation is recorded, so the environment is faked and the behaviour is not.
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
const attestation = (over: Record<string, unknown> = {}) => ({ predicateType: 'https://slsa.dev/provenance/v1', subjects: [], bound: true, publisher: { repository: 'Kai-Hacks-AI/KAAL', path: '.github/workflows/kaal-publishing.yml', ref: 'refs/heads/main', builder: null }, source: { uri: 'git+https://github.com/Kai-Hacks-AI/KAAL@refs/heads/main', commit: D, invocation: 'run' }, authentic: true, unverified: false, ...over });
const observed = (outcome: string, attestations: unknown[] | null, diagnostics: unknown[] = []) => ({ outcome, diagnostics, detail: { name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0', provenance: attestations === null ? null : { url: 'https://registry.npmjs.org/-/npm/v1/attestations/x', attestations } } });
const confirm = (observation: unknown | undefined, dispatched = D) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg62-a3c-'));
  const file = join(dir, 'provenance.json');
  if (observation !== undefined) writeFileSync(file, typeof observation === 'string' ? observation : JSON.stringify(observation));
  const r = spawnSync('bash', ['-e', '-c', cut('# tag-confirm-begin', '# tag-confirm-end')], { cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH, MODE: 'confirm', PACKAGE: 'packages/kaal-x', GITHUB_STEP_SUMMARY: join(dir, 'summary.md'), AUTHORIZED_SOURCE: M, DISPATCHED_REVISION: dispatched, PROVENANCE_OBSERVATION: file, HOME: dir } });
  let summary = ''; try { summary = readFileSync(join(dir, 'summary.md'), 'utf8'); } catch { /* none */ }
  return { status: r.status, text: r.stderr + r.stdout + summary };
};

test('GAP9: an authentic, bound attestation whose source commit is the recorded D passes, though it differs from M', () => {
  const r = confirm(observed('PASS', [attestation()])); assert.equal(r.status, 0, r.text);
});
test('GAP9: a source commit other than the recorded D is a FAIL naming M, D and P', () => {
  const r = confirm(observed('PASS', [attestation({ source: { uri: null, commit: OTHER, invocation: null } })]));
  assert.notEqual(r.status, 0); assert.match(r.text, /FAIL/); assert.ok(r.text.includes(M) && r.text.includes(D) && r.text.includes(OTHER), r.text);
});
test('GAP9: an attestation the verifier rejected (authentic false) is a FAIL', () => {
  const r = confirm(observed('FAIL', [attestation({ authentic: false, unverified: true })], [{ code: 'provenance-not-authentic', message: 'rejected' }]));
  assert.notEqual(r.status, 0); assert.match(r.text, /FAIL/);
});
test("GAP9: an attestation not bound to the receipt's integrity is a FAIL", () => {
  const r = confirm(observed('PASS', [attestation({ bound: false })])); assert.notEqual(r.status, 0); assert.match(r.text, /FAIL/);
});
for (const [why, obs] of [
  ['authenticity not established (no verifier, authentic null)', observed('UNKNOWN', [attestation({ authentic: null, unverified: true })], [{ code: 'authenticity-not-established', message: 'no verifier' }])],
  ['no attestation stated', observed('PASS', null)],
  ['an attestation with no source commit (a HOSTS before CHG28)', observed('PASS', [attestation({ source: null })])],
  ['an attestation that states no sha512, so binding is not known', observed('PASS', [attestation({ bound: null })])],
  ['an observation HOSTS could not make', observed('UNKNOWN', null, [{ code: 'registry-unreachable', message: 'down' }])],
  ['an observation file that is not JSON', 'not json'],
  ['no observation at all', undefined],
] as const) {
  test(`GAP9: ${why} is UNKNOWN, never a pass`, () => {
    const r = confirm(obs); assert.notEqual(r.status, 0, r.text); assert.match(r.text, /UNKNOWN/);
  });
}
test('GAP9: a recorded D that is not a full commit is UNKNOWN', () => {
  const r = confirm(observed('PASS', [attestation()]), ''); assert.notEqual(r.status, 0); assert.match(r.text, /UNKNOWN/);
});
test('GAP9: the block resolves no git relation of its own', () => {
  assert.doesNotMatch(cut('# tag-confirm-begin', '# tag-confirm-end'), /\bgit\b/);
});
test("GAP9: P comes from HOSTS' observeProvenance in an earlier Confirm step, never set empty by the workflow", () => {
  const w = y(); const obs = w.indexOf('observeProvenance'), block = w.indexOf('# tag-confirm-begin');
  assert.ok(obs > 0 && obs < block, 'observeProvenance is called before the relation block');
  assert.doesNotMatch(w, /echo "provenance=" >>/);
});
