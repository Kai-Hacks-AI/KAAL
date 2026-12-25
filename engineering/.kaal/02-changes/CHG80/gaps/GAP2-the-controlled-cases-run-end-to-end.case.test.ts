/*---
id: TC794
guid: 46ebadbe-4a34-4b20-b6a3-66aec969c606
verifies: [8f2efabe-2159-438a-ac0c-50a9238bc7fa]
---*/
// Change Test Case of CHG80: it dies with the Change. It runs the demonstration entry, which runs the real pieces of both legs (see demonstration.fixture.ts), and asserts the exact verdict
// and reason of each controlled case: the positive, the six rejecting, the six UNKNOWN and the two separation cases, the join of the two legs, and that the committed report is that run's table.
// The two cases PLAN amendment 2 records as findings (the positive at the job, and no stage receipt) assert what the pieces answer; neither turns UNKNOWN into PASS.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Observed } from './demonstration.fixture.ts';
import { recordedSha512, stageJobText, tarball } from './demonstration.fixture.ts';
import { createHash } from 'node:crypto';

const entry = new URL('../../../wiring/demonstrate-provenance.mjs', import.meta.url);
const reportFile = new URL('../../../../14-operations/provenance-demonstration.md', import.meta.url);

let once: Promise<{ observed: Observed[]; join: any; report: string }> | undefined;
const demonstration = () => (once ??= import(entry.href).then((m) => m.run()));
const one = async (id: string): Promise<Observed> => { const x = (await demonstration()).observed.find((o) => o.id === id); assert.ok(x, `the run recorded no case ${id}`); return x; };
const T = { timeout: 600000 };

test('GAP2: the entry exists, runs both legs and records the fifteen controlled cases as 1 positive (two legs), 6 rejecting, 6 UNKNOWN and 2 separation', T, async () => {
  assert.ok(existsSync(entry), 'engineering/.kaal/wiring/demonstrate-provenance.mjs is absent');
  const { observed } = await demonstration();
  const count = (k: string) => observed.filter((o) => o.kind === k).length;
  assert.deepEqual([count('positive'), count('rejecting'), count('unknown'), count('separation')], [2, 6, 6, 2]);
  assert.deepEqual(observed.map((o) => o.id), ['P-A', 'P-B', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'U1', 'U2', 'U3', 'U4', 'U5', 'U6', 'S1', 'S2']);
  for (const o of observed) assert.equal(o.verdict, o.expected, `${o.id} (${o.what}): expected ${o.expected}, observed ${o.verdict}: ${o.reason}`);
});

test('GAP2 positive, leg A: every stage before publication is PASS and Ship stages npm once', T, async () => {
  const x = await one('P-A');
  assert.equal(x.verdict, 'PASS');
  assert.deepEqual(x.detail?.stages, ['Dispatch PASS', 'Release tag PASS', 'Tag protection PASS', 'Pack PASS', 'Stage PASS']);
  assert.equal(x.detail?.npmCalls, 1);
});

test('GAP2 positive, leg B (finding 1): the relation and PACKAGES Confirm are PASS with both attestations, and the job is UNKNOWN because of the stopgap read, never PASS', T, async () => {
  const x = await one('P-B');
  assert.deepEqual([x.detail?.relation, x.detail?.packages, x.verdict], ['PASS', 'PASS', 'UNKNOWN']);
  assert.match(String(x.reason), /provenance \(repository, workflow, commit\) is not stated by the registry/);
  assert.ok((x.detail?.findings as string[]).some((f) => /not stated by the registry/.test(f)), 'the job names the stopgap finding');
});

const rejecting: [string, RegExp, Record<string, string>?][] = [
  ['R1', /resolves to .*expected/s],
  ['R2', /not bound to the integrity of the receipt/, { relation: 'FAIL', packages: 'FAIL' }],
  ['R3', /not the recorded dispatch commit e{40}/, { relation: 'FAIL', packages: 'PASS' }],
  ['R4', /verifier rejected an attestation/, { relation: 'FAIL', packages: 'FAIL' }],
  ['R5', /PACKAGES Confirm: FAIL/, { relation: 'PASS', packages: 'FAIL' }],
  ['R6', /staged receipt, authorization and stage\.json are missing/, { relation: 'UNKNOWN' }],
];
for (const [id, reason, parts] of rejecting) {
  test(`GAP2 rejecting ${id}: FAIL with its reason`, T, async () => {
    const x = await one(id);
    assert.equal(x.verdict, 'FAIL'); assert.match(x.reason, reason);
    for (const [k, v] of Object.entries(parts ?? {})) assert.equal(x.detail?.[k], v, `${id}: ${k}`);
  });
}
test('GAP2 rejecting R1: the tag stops the run after Dispatch and nothing is staged', T, async () => {
  const x = await one('R1'); assert.deepEqual(x.detail?.stages, ['Dispatch PASS', 'Release tag FAIL']); assert.equal(x.detail?.npmCalls, 0);
});

const unknown: [string, RegExp, Record<string, string>?][] = [
  ['U1', /authenticity is not established/, { relation: 'UNKNOWN', packages: 'UNKNOWN' }],
  ['U2', /missing evidence: no https:\/\/github\.com\/npm\/attestation\/tree\/main\/specs\/publish\/v0\.1 attestation/, { relation: 'UNKNOWN', packages: 'PASS' }],
  ['U3', /authenticity is not established/, { relation: 'UNKNOWN', packages: 'UNKNOWN' }],
  ['U4', /authenticity is not established/, { relation: 'UNKNOWN', packages: 'UNKNOWN' }],
  ['U5', /shallow/],
  ['U6', /rulesets cannot be read/],
];
for (const [id, reason, parts] of unknown) {
  test(`GAP2 UNKNOWN ${id}: UNKNOWN (never PASS, never FAIL) with its reason`, T, async () => {
    const x = await one(id);
    assert.equal(x.verdict, 'UNKNOWN'); assert.notEqual(x.verdict, 'PASS' as string); assert.match(x.reason, reason);
    for (const [k, v] of Object.entries(parts ?? {})) assert.equal(x.detail?.[k], v, `${id}: ${k}`);
  });
}
test('GAP2 UNKNOWN U5 and U6: Ship is never asked and npm is never called', T, async () => {
  for (const id of ['U5', 'U6']) assert.equal((await one(id)).detail?.npmCalls, 0, id);
});

test('GAP2 separation S1: staging is given the registry that serves the attestations, reads none, and decides exactly as without it', T, async () => {
  const s = await one('S1'); const p = await one('P-A');
  assert.equal(s.detail?.attestationsAvailable, true);
  assert.deepEqual(s.detail?.requests, [], 'the stage run made no request to the registry');
  assert.deepEqual(s.detail?.stages, p.detail?.stages); assert.equal(s.verdict, p.verdict);
  // and the stage job itself says nothing of attestations: it only asks npm to generate provenance (an environment request), never reads one.
  const text = stageJobText();
  assert.doesNotMatch(text, /attestation|verifier|observeProvenance/i);
  assert.deepEqual(text.match(/^.*provenance.*$/gim)?.map((l) => l.trim()), ['# Provenance is asked for through the environment, which HOSTS passes on to npm.', 'export NPM_CONFIG_PROVENANCE=true']);
});
test('GAP2 separation S2: a good P (the relation PASS) and a contradicted pre-publication fact still end FAIL', T, async () => {
  const x = await one('S2');
  assert.deepEqual([x.detail?.relation, x.detail?.packages, x.verdict], ['PASS', 'FAIL', 'FAIL']);
});

test('GAP2 join: every field the confirm job reads from the receipt, stage.json and the authorization is one leg A\'s stage job wrote', T, async () => {
  const { join } = await demonstration();
  assert.ok(join.reads.receipt.length >= 5 && join.reads.stage.length >= 2 && join.reads.authorization.length >= 2, JSON.stringify(join.reads));
  const w = join.written; assert.ok(w, 'leg A wrote the receipt, stage.json and the authorization');
  for (const f of join.reads.receipt) assert.ok(f in w.receipt, `receipt.${f}`);
  for (const f of join.reads.stage) assert.ok(f in w.stage, `stage.${f}`);
  for (const f of join.reads.authorization) assert.ok(f in w.authorization, `authorization.${f}`);
});

test('GAP2 the recorded tarball is the artifact the recorded attestations are about', () => {
  assert.equal(createHash('sha512').update(tarball()).digest('hex'), recordedSha512);
});

test('GAP2 the committed report is this run: the same chain, the same recorded run and findings, only the revision line may differ', T, async () => {
  assert.ok(existsSync(reportFile), 'the recorded report is absent');
  const strip = (t: string) => t.split('\n').filter((l) => !/^- Source revision of the run:/.test(l)).join('\n');
  assert.equal(strip(readFileSync(reportFile, 'utf8')), strip((await demonstration()).report));
});
