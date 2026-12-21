/*---
id: TC775
guid: 30ad7398-a9f8-42c0-910d-b82400782786
verifies: [5534a936-fd17-45fc-a769-d9b34ad04589]
---*/
// Change Test Case of CHG62 (amendment 4): it dies with the Change. The workflow source is judged as if wired, by Engineering CHG65's own judge in
// a temporary root that holds this repository's standard and Engineering's conf. The relation block runs on a recorded HOSTS observation and the
// verdict block on its outputs: the real blocks, a fake environment.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const at = (p: string) => new URL(`../../../../../${p}`, import.meta.url).pathname;
const wfFile = at('engineering/13-source/github/workflows/kaal-publishing.yml');
const y = () => readFileSync(wfFile, 'utf8');
const cut = (begin: string, end: string) => {
  const w = y(); const a = w.indexOf(begin), b = w.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `${begin} to ${end} is found in the workflow source`);
  return w.slice(w.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
const confirmJob = () => { const w = y(); const a = w.indexOf('\n  confirm-publishing:\n'); assert.ok(a >= 0, 'the confirm job exists'); return w.slice(a); };
const relationStep = () => { const j = confirmJob(); const id = j.indexOf('        id: relation\n'); assert.ok(id > 0, 'the relation step exists'); const start = j.lastIndexOf('      - name:', id), end = j.indexOf('\n      - ', id); return j.slice(start, end); };

test('GAP10: judged as if wired, by the CHG65 judge, kaal-publishing.yml passes item 5 and has no item-5 finding', () => {
  const root = mkdtempSync(join(tmpdir(), 'chg62-a4j-'));
  for (const [from, to] of [
    ['engineering/13-source/github/workflows/standard.md', 'engineering/13-source/github/workflows/standard.md'],
    ['engineering/.kaal/config/engineering.conf', 'engineering/.kaal/config/engineering.conf'],
    ['engineering/13-source/github/workflows/kaal-publishing.yml', '.github/workflows/kaal-publishing.yml'],
  ]) { mkdirSync(join(root, to, '..'), { recursive: true }); copyFileSync(at(from), join(root, to)); }
  const r = spawnSync('bash', [at('engineering/13-source/github/scripts/judge-workflows.sh'), root], { encoding: 'utf8' });
  let result: any; try { result = JSON.parse(r.stdout); } catch { assert.fail('the judge gave no readable result: ' + r.stdout + r.stderr); }
  assert.ok(Array.isArray(result.findings) && result.findings.length > 0, 'the judge judged the workflow');
  const ours = result.findings.filter((f: any) => f.workflow === 'kaal-publishing.yml');
  assert.ok(ours.length > 0, 'the judge reports on kaal-publishing.yml');
  const item5 = ours.filter((f: any) => f.item === 5 && f.verdict !== 'PASS');
  assert.deepEqual(item5.map((f: any) => f.reason), []);
  // The CPO on #5281: the item-5 PASS is asserted explicitly, not inferred from the absence of a finding. The root holds only this workflow, so the item verdict is its own.
  const verdict5 = (result.items ?? []).find((i: any) => i.item === 5);
  assert.equal(verdict5?.verdict, 'PASS', JSON.stringify(result.items));
});
test('GAP10: the relation step has no continue-on-error', () => {
  assert.doesNotMatch(relationStep(), /continue-on-error/);
});

// The relation block reports and exits 0, whatever the verdict.
const D = 'd'.repeat(40);
const relation = (observation: unknown) => {
  const dir = mkdtempSync(join(tmpdir(), 'chg62-a4r-')); const file = join(dir, 'provenance.json');
  writeFileSync(file, JSON.stringify(observation));
  const r = spawnSync('bash', ['-e', '-c', cut('# tag-confirm-begin', '# tag-confirm-end')], { cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH ?? '', MODE: 'confirm', AUTHORIZED_SOURCE: 'a'.repeat(40), DISPATCHED_REVISION: D, PROVENANCE_OBSERVATION: file, GITHUB_OUTPUT: join(dir, 'out.txt'), GITHUB_STEP_SUMMARY: join(dir, 's.md'), HOME: dir } });
  let out = ''; try { out = readFileSync(join(dir, 'out.txt'), 'utf8'); } catch { /* none */ }
  return { status: r.status, verdict: (out.match(/^verdict=(.*)$/m) ?? [])[1], text: r.stderr + r.stdout };
};
const att = (commit: string) => ({ predicateType: 'https://slsa.dev/provenance/v1', subjects: [], bound: true, publisher: null, source: { uri: null, commit, invocation: null }, authentic: true, unverified: false });
// engineering/CHG43 D3: a relation PASS needs npm's publish attestation beside the SLSA provenance.
const pub = { predicateType: 'https://github.com/npm/attestation/tree/main/specs/publish/v0.1', subjects: [], bound: true, publisher: null, source: null, authentic: true, unverified: false };
const obs = (outcome: string, attestations: unknown[]) => ({ outcome, diagnostics: [], detail: { provenance: { url: 'https://registry.npmjs.org/-/npm/v1/attestations/x', attestations } } });
for (const [why, o, v] of [
  ['a PASS relation', obs('PASS', [pub, att(D)]), 'PASS'],
  ['a FAIL relation', obs('PASS', [att('e'.repeat(40))]), 'FAIL'],
  ['an UNKNOWN relation', obs('UNKNOWN', [att(D)]), 'UNKNOWN'],
] as const) {
  test(`GAP10: the relation step reports ${why} as its verdict and does not fail itself`, () => {
    const r = relation(o); assert.equal(r.verdict, v, r.text); assert.equal(r.status, 0, r.text);
  });
}

// The step that always runs alone decides, and keeps the names.
const overall = (outcome: string, verdict?: string) => {
  const d = mkdtempSync(join(tmpdir(), 'chg62-a4v-'));
  const r = spawnSync('bash', ['-e', '-c', cut('# relation-verdict-begin', '# relation-verdict-end')], { cwd: d, encoding: 'utf8', env: { PATH: process.env.PATH ?? '', RELATION_OUTCOME: outcome, ...(verdict === undefined ? {} : { RELATION_VERDICT: verdict }), GITHUB_STEP_SUMMARY: join(d, 's.md') } });
  return { status: r.status, text: r.stderr + r.stdout };
};
test('GAP10: a FAIL verdict from a relation step that succeeded fails Confirm as FAIL', () => { const r = overall('success', 'FAIL'); assert.notEqual(r.status, 0); assert.match(r.text, /FAIL/); assert.doesNotMatch(r.text, /UNKNOWN/); });
test('GAP10: an UNKNOWN verdict from a relation step that succeeded fails Confirm as UNKNOWN', () => { const r = overall('success', 'UNKNOWN'); assert.notEqual(r.status, 0); assert.match(r.text, /UNKNOWN/); assert.doesNotMatch(r.text, /\bFAIL\b/); });
test('GAP10: a relation step that could not report fails Confirm as UNKNOWN', () => { const r = overall('failure'); assert.notEqual(r.status, 0); assert.match(r.text, /UNKNOWN/); });
test('GAP10: the step that decides has no continue-on-error and always runs', () => {
  const j = confirmJob(); const v = j.indexOf('# relation-verdict-begin'); const start = j.lastIndexOf('      - name:', v);
  const step = j.slice(start, v); assert.match(step, /if: always\(\)/); assert.doesNotMatch(step, /continue-on-error/);
});
