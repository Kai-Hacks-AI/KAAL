/*---
id: TC81
guid: e4b20739-1991-434e-98da-de314e5bd1b6
verifies: [c68982a8-24f6-4e48-9e67-423ddd66ab3c]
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
  'bundled dependencies': 'observed',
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

test('the observed rows agree with their sources', () => {
  assert.ok(existsSync(record), 'the record exists');
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const state = row('private flag')?.state ?? '';
  assert.equal(/\bset\b/i.test(state) && !/not set/i.test(state), manifest.private === true, 'private flag agrees with package.json');
  // Bundled dependencies: the record names each version the manifest declares, the manifest lists it in bundleDependencies and the vendored tarball exists.
  const bundled = row('bundled dependencies')?.state ?? '';
  for (const name of ['@kaihacksai/kaal-shares', '@kaihacksai/kaal-hosts']) {
    const version = manifest.dependencies?.[name];
    assert.ok(version && !/^file:/.test(version), 'plain version: ' + name);
    assert.ok(manifest.bundleDependencies?.includes(name), 'bundled: ' + name);
    assert.ok(bundled.includes(name.split('/')[1] + '@' + version), 'the record names ' + name + '@' + version);
    assert.ok(existsSync(join(root, 'vendor', name.replace('@', '').replace('/', '-') + '-' + version + '.tgz')), 'vendored tarball: ' + name);
  }
  // The consumer AGENTS.md row agrees with the declaration.
  const agents = row('consumer AGENTS.md')?.state ?? '';
  assert.equal(/\bdeclared\b/i.test(agents) && !/not declared/i.test(agents), manifest.kaalBuild?.agents !== undefined, 'the AGENTS.md row agrees with kaalBuild.agents');
  // The content row names the Changes, and each is on main.
  const content = row('content on main')?.state ?? '';
  for (const change of ['CHG25', 'CHG26', 'CHG28', 'CHG30', 'CHG31']) {
    assert.match(content, new RegExp('\\b' + change + '\\b'), 'the record names ' + change);
    assert.ok(existsSync(join(root, '03-changes', change, 'plan.md')), change + ' is on main');
  }
});
