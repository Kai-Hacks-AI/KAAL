/*---
id: TC740
guid: 49484ed7-bd32-46f7-88c5-617078ad567c
verifies: [db181508-992c-48f3-8f7c-795609556a16]
---*/
// Change Test Case of CHG67: it dies with the Change (the standing Case TC743 carries the same scenarios on). The extended JSON of the judge over a tree.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const scripts = join(repo, 'engineering/13-source/github/scripts');
const render = join(scripts, 'render-judgement.sh');
const judgeSh = join(scripts, 'judge-workflows.sh');
// A fixed judge result of the extended shape: one capability red, one green, one not judged yet, and Engineering rows.
const result = {
  outcome: 'FAIL', revision: 'abc1234', judge: 'def5678', items: [{ item: 1, verdict: 'PASS' }, { item: 9, verdict: 'FAIL' }],
  counts: { FAIL: 2, UNKNOWN: 1, PASS: 3, findings: 6, capabilities: 3, green: 1 },
  capabilities: [
    { capability: 'kaal-alpha', workflow: 'PASS', conf: 'PASS', shape: 'FAIL', lanes: 'PASS', overall: 'FAIL' },
    { capability: 'kaal-beta', workflow: 'PASS', conf: 'PASS', shape: 'PASS', lanes: 'PASS', overall: 'PASS' },
    { capability: 'kaal-gamma', workflow: 'FAIL', conf: 'FAIL', shape: 'NOT_JUDGED', lanes: 'NOT_JUDGED', overall: 'FAIL' },
  ],
  engineering: [{ workflow: 'codeql.yml', verdict: 'PASS', reason: 'owned by Engineering (engineering.conf)' }, { workflow: 'kaal-publishing.yml', verdict: 'UNKNOWN', reason: 'an || true that cannot be classified' }],
  findings: [
    { capability: 'kaal-alpha', rule: 'item', verdict: 'FAIL', item: 9, standard: { item: 9, link: 'engineering/13-source/github/workflows/standard.md#L19' }, where: { file: '.github/workflows/kaal-alpha.yml', job: null, step: null }, expected: 'the rows of the capability shape by their fixed names', observed: 'no row verify alpha standard', owner: 'kaal-alpha', reason: 'shape' },
    { capability: 'kaal-gamma', rule: 'workflow-missing', verdict: 'FAIL', item: 13, standard: { item: 13, link: 'engineering/13-source/github/workflows/standard.md#L24' }, where: { file: '.github/workflows/kaal-gamma.yml', job: null, step: null }, expected: 'a wired workflow kaal-gamma.yml', observed: 'none', owner: 'kaal-gamma', reason: 'no workflow' },
  ],
};
const run = (r: unknown) => { const d = mkdtempSync(join(tmpdir(), 'chg67-')); writeFileSync(join(d, 'result.json'), JSON.stringify(r)); const x = spawnSync('bash', [render, join(d, 'result.json')], { encoding: 'utf8' }); return { code: x.status, out: x.stdout, err: x.stderr }; };

const stdSrc = join(repo, 'engineering/13-source/github/workflows/standard.md');
const tree = () => { const d = mkdtempSync(join(tmpdir(), 'chg67t-')); const put = (p: string, c: string) => { mkdirSync(join(d, dirname(p)), { recursive: true }); writeFileSync(join(d, p), c); }; put('packages/kaal-alpha/package.json', '{"name":"@kaihacksai/kaal-alpha"}'); put('.github/workflows/kaal-alpha.yml', 'name: KAAL alpha\non: pull_request\njobs: {}\n'); put('engineering/13-source/github/workflows/standard.md', readFileSync(stdSrc, 'utf8')); return d; };
test('every finding carries the standard item and its link, where it is, expected, observed and owner', () => {
  const r = spawnSync('bash', [judgeSh, tree()], { encoding: 'utf8' });
  const j = JSON.parse(r.stdout);
  assert.ok(j.findings.length > 0);
  for (const f of j.findings) {
    assert.equal(typeof f.standard?.item, 'number', JSON.stringify(f));
    assert.match(f.standard.link, /standard\.md#L\d+$/);
    assert.ok('where' in f && 'file' in f.where && 'job' in f.where && 'step' in f.where, 'where is stated, null when unknown');
    assert.ok(typeof f.expected === 'string' && f.expected.length > 0, 'expected');
    assert.ok(typeof f.observed === 'string' && f.observed.length > 0, 'observed');
    assert.ok('owner' in f, 'owner');
  }
});
test('the result carries the capabilities with their columns, Engineering and the counts', () => {
  const j = JSON.parse(spawnSync('bash', [judgeSh, tree()], { encoding: 'utf8' }).stdout);
  const a = j.capabilities?.find((c: any) => c.capability === 'kaal-alpha');
  assert.ok(a, 'kaal-alpha is listed');
  for (const k of ['workflow', 'conf', 'shape', 'lanes', 'overall']) assert.ok(['PASS', 'FAIL', 'UNKNOWN', 'NOT_JUDGED'].includes(a[k]), k);
  assert.ok(Array.isArray(j.engineering));
  assert.equal(typeof j.counts?.findings, 'number');
  assert.equal(j.counts.findings, j.findings.length);
});

const tree2 = (workflow: string) => { const d = tree(); writeFileSync(join(d, '.github/workflows/kaal-alpha.yml'), workflow); return d; };
const alphaOf = (d: string) => JSON.parse(spawnSync('bash', [judgeSh, d], { encoding: 'utf8' }).stdout).capabilities?.find((c: any) => c.capability === 'kaal-alpha');
test('a violation outside the shape and lanes columns (item 12) turns the capability red in the column other and in overall', () => {
  const a = alphaOf(tree2('name: KAAL alpha\non: pull_request\njobs:\n  verify:\n    name: verify alpha\n    runs-on: ubuntu-latest\n    steps:\n      - run: node packages/kaal-alpha/skills/kaal-alpha/scripts/x.mjs\n'));
  assert.ok(a, 'kaal-alpha is listed');
  assert.equal(a.other, 'FAIL');
  assert.equal(a.overall, 'FAIL');
});
test('an item the judge cannot establish (item 5, an unclassifiable || true) is UNKNOWN in other and never green in overall', () => {
  const a = alphaOf(tree2('name: KAAL alpha\non: pull_request\njobs:\n  verify:\n    name: verify alpha\n    runs-on: ubuntu-latest\n    steps:\n      - run: somefn "$x" 2>&1 || true\n'));
  assert.ok(a, 'kaal-alpha is listed');
  assert.notEqual(a.overall, 'PASS');
  assert.notEqual(a.other, 'PASS');
});
