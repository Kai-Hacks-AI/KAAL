/*---
id: TC84
guid: 8bd13d07-d916-4a9c-b71b-a6bb8e9b424c
verifies: [4e8f872a-e99e-4eaf-873f-95b0c392d8b4]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url).pathname;
const record = join(root, '14-operations', 'release-readiness.md');
const CONDITIONS = /approved|installed|demonstrated|needs (the Owner's )?go/i;
// The named items the rc.0 record must carry, each observed (checked against its source) or a decision (recorded evidence).
const REQUIRED: Record<string, 'observed' | 'decision'> = {
  'content on main': 'observed',
  'SHARES from npmjs': 'observed',
  'private flag': 'observed',
  'RH2 acceptance': 'decision',
  'verify kaal-guides red by design': 'decision',
  'Pick and Pack at main': 'decision',
  'Engineering': 'decision',
  'consumer demonstration': 'decision',
  'first publish': 'decision',
};
type Row = { item: string; state: string; condition: string; source: string; kind: string };
const rows = (): Row[] =>
  readFileSync(record, 'utf8').split('\n').filter((line) => /^\|/.test(line) && !/^\|\s*-/.test(line)).slice(1)
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()))
    .map(([item, state, condition, source, kind]) => ({ item, state, condition, source, kind }));
const row = (item: string) => rows().find((r) => r.item === item);

test('GAP1: the readiness record exists', () => {
  assert.ok(existsSync(record), '14-operations/release-readiness.md exists');
});

test('GAP1: every required item is present by name with a state, a release condition and its kind', () => {
  assert.ok(existsSync(record), 'the record exists');
  for (const [item, kind] of Object.entries(REQUIRED)) {
    const r = row(item);
    assert.ok(r, 'required item: ' + item);
    assert.ok(r.state, 'state: ' + item);
    assert.match(r.condition, CONDITIONS, 'release condition: ' + item);
    assert.equal(r.kind, kind, 'kind: ' + item);
  }
});

test('GAP1: every decision row records evidence, a link or a reference, never an inference', () => {
  assert.ok(existsSync(record), 'the record exists');
  for (const [item, kind] of Object.entries(REQUIRED)) if (kind === 'decision') assert.match(row(item)?.source ?? '', /https?:\/\/\S+|#\d+/, 'evidence: ' + item);
});

test('GAP1: the observed rows agree with their sources', () => {
  assert.ok(existsSync(record), 'the record exists');
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const state = row('private flag')?.state ?? '';
  assert.equal(/\bset\b/i.test(state) && !/not set/i.test(state), manifest.private === true, 'private flag agrees with package.json');
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  const shares = lock.packages?.['node_modules/@kaihacksai/kaal-shares'];
  assert.match(shares?.resolved ?? '', /^https:\/\/registry\.npmjs\.org\//, 'SHARES resolves from the registry');
  // The recorded state is compared with the source, not only the source checked: the version the lock resolves is the version the record names.
  const sharesState = row('SHARES from npmjs')?.state ?? '';
  assert.ok(shares?.version && sharesState.includes('kaal-shares@' + shares.version), 'the record names the version the lock resolves: ' + shares?.version);
  assert.match(sharesState, /registry/i, 'the record says SHARES comes from the registry');
  // The content row names the Changes, and each is observed on main.
  const contentState = row('content on main')?.state ?? '';
  assert.match(contentState, /\bCHG19\b/, 'the record names CHG19');
  assert.match(contentState, /\bCHG22\b/, 'the record names CHG22');
  assert.ok(existsSync(join(root, '20-learnings', 'rehearsals', 'RH2', 'evals.json')), 'CHG19: the RH2 definition is on main');
  assert.ok(!/file:/.test(JSON.stringify(manifest.dependencies ?? {})), 'no vendored dependency');
  assert.ok(existsSync(join(root, '02-changes', 'CHG22', 'retired.md')), 'CHG22 retired');
  assert.ok(existsSync(join(root, '11-requirements', 'test-cases', 'TC83-consumer-agents.test.ts')), 'TC83 permanent');
});
