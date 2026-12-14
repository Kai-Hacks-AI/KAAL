/*---
id: TC81
guid: e4b20739-1991-434e-98da-de314e5bd1b6
verifies: [c68982a8-24f6-4e48-9e67-423ddd66ab3c]
---*/
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url).pathname;
const record = join(root, '14-operations', 'release-readiness.md');
const CONDITIONS = /approved|installed|demonstrated|needs (the Owner's )?go/i;
// The named items the rc.0 record must carry, each observed (checked against its source) or a decision (recorded evidence).
const REQUIRED: Record<string, 'observed' | 'decision'> = {
  'content on main': 'observed',
  'dependencies': 'observed',
  'HOSTS dependency': 'decision',
  'HOSTS from npmjs': 'observed',
  'private flag': 'observed',
  'consumer AGENTS.md': 'observed',
  'Engineering': 'decision',
  'evaluation': 'decision',
  'Pick and Pack at main': 'decision',
  'consumer demonstration': 'decision',
  'release tag': 'decision',
  'first publish': 'decision',
};
type Row = { item: string; state: string; condition: string; source: string; kind: string };
const rows = (): Row[] =>
  readFileSync(record, 'utf8').split('\n').filter((line) => /^\|/.test(line) && !/^\|\s*-/.test(line)).slice(1)
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()))
    .map(([item, state, condition, source, kind]) => ({ item, state, condition, source, kind }));
const row = (item: string) => rows().find((r) => r.item === item);

test('the readiness record exists', () => {
  assert.ok(existsSync(record), '14-operations/release-readiness.md exists');
});

test('every required item is present by name with a state, a release condition and its kind', () => {
  assert.ok(existsSync(record), 'the record exists');
  for (const [item, kind] of Object.entries(REQUIRED)) {
    const r = row(item);
    assert.ok(r, 'required item: ' + item);
    assert.ok(r.state, 'state: ' + item);
    assert.match(r.condition, CONDITIONS, 'release condition: ' + item);
    assert.equal(r.kind, kind, 'kind: ' + item);
  }
});

test('every decision row records evidence, a link or a reference, never an inference', () => {
  assert.ok(existsSync(record), 'the record exists');
  for (const [item, kind] of Object.entries(REQUIRED)) if (kind === 'decision') assert.match(row(item)?.source ?? '', /https?:\/\/\S+|#\d+/, 'evidence: ' + item);
});

test('the consumer demonstration is a publication gate: demonstrated, never approved by inference', () => {
  assert.ok(existsSync(record), 'the record exists');
  const demo = row('consumer demonstration');
  assert.ok(demo, 'the row exists');
  assert.match(demo.condition, /demonstrated/i);
  assert.match(demo.state, /fresh|outside the development repository/i, 'states that it is a fresh installation outside the development repository');
});

test('evaluation before publication is mandatory and is a demonstrated gate, not a choice', () => {
  assert.ok(existsSync(record), 'the record exists');
  const evaluation = row('evaluation');
  assert.ok(evaluation, 'the row exists');
  assert.match(evaluation.state, /mandatory/i, 'states that evaluation before publication is mandatory');
  assert.match(evaluation.condition, /demonstrated/i, 'a gate: demonstrated, never inferred');
});

test('the HOSTS dependency decision is recorded as the Owner decision: no bundle, consume published HOSTS', () => {
  assert.ok(existsSync(record), 'the record exists');
  const hosts = row('HOSTS dependency');
  assert.ok(hosts, 'the row exists');
  assert.match(hosts.state, /no bundle/i, 'records the Owner decision: no bundle');
  assert.match(hosts.state, /published HOSTS/i, 'says PACKAGES consumes published HOSTS');
  assert.match(hosts.condition, /approved/i, 'a decision the Owner gave, not inferred');
  assert.match(hosts.source, /https?:\/\/\S+/, 'cites the Owner review');
});

test('the observed rows agree with their sources', () => {
  assert.ok(existsSync(record), 'the record exists');
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const state = row('private flag')?.state ?? '';
  assert.equal(/\bset\b/i.test(state) && !/not set/i.test(state), manifest.private === true, 'private flag agrees with package.json');
  // Bundled dependencies: the record names each version the manifest declares, the manifest lists it in bundleDependencies and the vendored tarball exists.
  const dependencies = row('dependencies')?.state ?? '';
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  for (const name of ['@kaihacksai/kaal-shares', '@kaihacksai/kaal-hosts']) {
    const version = manifest.dependencies?.[name];
    assert.ok(version && !/^file:/.test(version), 'plain version: ' + name);
    assert.ok(dependencies.includes(name.split('/')[1] + '@' + version), 'the record names ' + name + '@' + version);
    // The record agrees with the manifest: a library is called bundled exactly when the manifest bundles it.
    const bundled = manifest.bundleDependencies?.includes(name) === true;
    const sentence = dependencies.split(/;/).find((part) => part.includes(name.split('/')[1])) ?? '';
    assert.equal(/bundled/i.test(sentence) && !/not bundled/i.test(sentence), bundled, 'bundled agrees with the manifest: ' + name);
    if (bundled) assert.ok(existsSync(join(root, 'vendor', name.replace('@', '').replace('/', '-') + '-' + version + '.tgz')), 'vendored tarball: ' + name);
  }
  // The release criterion row agrees with the lock: HOSTS resolves from the registry exactly when the record says it is met.
  const hostsLock = lock.packages?.['node_modules/@kaihacksai/kaal-hosts'];
  // No vendored HOSTS tarball of any version may remain: the criterion says so explicitly.
  const vendored = existsSync(join(root, 'vendor')) ? readdirSync(join(root, 'vendor')).filter((name) => name.startsWith('kaihacksai-kaal-hosts-')) : [];
  const fromRegistry = /^https:\/\/registry\.npmjs\.org\//.test(hostsLock?.resolved ?? '') && !manifest.bundleDependencies?.includes('@kaihacksai/kaal-hosts') && vendored.length === 0;
  const criterion = row('HOSTS from npmjs')?.state ?? '';
  assert.equal(/not met/i.test(criterion), !fromRegistry, 'the HOSTS criterion row agrees with the lock and the manifest');
  // The consumer AGENTS.md row agrees with the declaration.
  const agents = row('consumer AGENTS.md')?.state ?? '';
  assert.equal(/\bdeclared\b/i.test(agents) && !/not declared/i.test(agents), manifest.kaalBuild?.agents !== undefined, 'the AGENTS.md row agrees with kaalBuild.agents');
  // The content row names the Changes, and each is delivered, not only planned: its ACT index file names it, a Case it left behind exists, and the record cites its promotion.
  const content = row('content on main')?.state ?? '';
  const index = join(root, '..', '..', '.kaal', 'changes', 'packages');
  const acts: string[] = [];
  const walk = (dir: string) => { for (const name of readdirSync(dir)) { const full = join(dir, name); if (statSync(full).isDirectory()) walk(full); else if (name === 'act.md') acts.push(readFileSync(full, 'utf8')); } };
  assert.ok(existsSync(index), 'the change index exists');
  walk(index);
  const DELIVERED: Record<string, string[]> = {
    CHG25: ['11-requirements/T15-builds-itself.test.ts'],
    CHG26: ['11-requirements/T17-command-contract.test.ts', '11-requirements/T18-declare-and-list.test.ts'],
    CHG28: ['03-changes/CHG28/gaps/GAP1-confirm-through-hosts.case.test.ts'],
    CHG30: ['11-requirements/T16-publisher-correspondence.test.ts'],
    CHG31: ['11-requirements/T19-consumer-agents.test.ts'],
    CHG33: ['11-requirements/T20-publishable-manifest.test.ts'],
    CHG34: ['11-requirements/T21-own-consumer-agents.test.ts'],
  };
  for (const [change, cases] of Object.entries(DELIVERED)) {
    assert.match(content, new RegExp('\\b' + change + '\\b'), 'the record names ' + change);
    assert.ok(acts.some((act) => new RegExp('\\b' + change + '\\b', 'i').test(act)), change + ' has an ACT in the change index');
    for (const file of cases) assert.ok(existsSync(join(root, file)), change + ' delivered the Case ' + file);
    assert.match(content, new RegExp(change + '[^#|]*#\\d+'), 'the record cites the promotion of ' + change);
  }
});
