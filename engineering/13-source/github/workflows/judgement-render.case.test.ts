/*---
id: TC743
guid: fe882f95-5c42-413b-ac10-a95f6bc60560
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Standing Test Case of the workflow standard (STD1), from engineering/CHG67: it stays after the Change. The extended judgement (standard item and link, where, expected, observed, owner, capabilities, engineering, counts), the summary rendered from it (summary line, table by capability, collapsed findings, the line for agents), the artifact workflow-judgement and the ownership of the github workflows.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
const scripts = join(repo, 'engineering/13-source/github/scripts');
const render = join(scripts, 'render-judgement.sh');
const judgeSh = join(scripts, 'judge-workflows.sh');
// A fixed judge result of the extended shape: one capability red, one green, one not judged yet, and Engineering rows.
const result = {
  outcome: 'FAIL', revision: 'abc1234', judge: 'def5678', items: [{ item: 1, verdict: 'PASS' }, { item: 9, verdict: 'FAIL' }],
  counts: { FAIL: 2, UNKNOWN: 1, PASS: 3, findings: 6, capabilities: 5, green: 1 },
  capabilities: [
    { capability: 'kaal-alpha', workflow: 'PASS', conf: 'PASS', shape: 'FAIL', lanes: 'PASS', other: 'PASS', overall: 'FAIL' },
    { capability: 'kaal-beta', workflow: 'PASS', conf: 'PASS', shape: 'PASS', lanes: 'PASS', other: 'PASS', overall: 'PASS' },
    { capability: 'kaal-delta', workflow: 'PASS', conf: 'PASS', shape: 'PASS', lanes: 'PASS', other: 'FAIL', overall: 'FAIL' },
    { capability: 'kaal-epsilon', workflow: 'PASS', conf: 'PASS', shape: 'PASS', lanes: 'PASS', other: 'UNKNOWN', overall: 'UNKNOWN' },
    { capability: 'kaal-gamma', workflow: 'FAIL', conf: 'FAIL', shape: 'NOT_JUDGED', lanes: 'NOT_JUDGED', other: 'NOT_JUDGED', overall: 'FAIL' },
  ],
  engineering: [{ workflow: 'codeql.yml', verdict: 'PASS', reason: 'owned by Engineering (engineering.conf)' }, { workflow: 'kaal-publishing.yml', verdict: 'UNKNOWN', reason: 'an || true that cannot be classified' }],
  findings: [
    { capability: 'kaal-alpha', rule: 'item', verdict: 'FAIL', item: 9, standard: { item: 9, link: 'engineering/13-source/github/workflows/standard.md#L19' }, where: { file: '.github/workflows/kaal-alpha.yml', job: null, step: null }, expected: 'the rows of the capability shape by their fixed names', observed: 'no row verify alpha standard', owner: 'kaal-alpha', reason: 'shape' },
    { capability: 'kaal-gamma', rule: 'workflow-missing', verdict: 'FAIL', item: 13, standard: { item: 13, link: 'engineering/13-source/github/workflows/standard.md#L24' }, where: { file: '.github/workflows/kaal-gamma.yml', job: null, step: null }, expected: 'a wired workflow kaal-gamma.yml', observed: 'none', owner: 'kaal-gamma', reason: 'no workflow' },
  ],
};
const run = (r: unknown) => { const d = mkdtempSync(join(tmpdir(), 'chg67-')); writeFileSync(join(d, 'result.json'), JSON.stringify(r)); const x = spawnSync('bash', [render, join(d, 'result.json')], { encoding: 'utf8' }); return { code: x.status, out: x.stdout, err: x.stderr }; };

test('the renderer exists and the first line is the summary line with the counts', () => {
  assert.ok(existsSync(render), 'render-judgement.sh exists');
  const { code, out } = run(result);
  assert.equal(code, 0);
  const first = out.split('\n').find((l) => l.trim() !== '') ?? '';
  assert.match(first, /FAIL/);
  assert.match(first, /1 of 5/, 'how many capabilities are green');
  assert.match(first, /2 FAIL/); assert.match(first, /1 UNKNOWN/); assert.match(first, /3 PASS/);
  assert.match(first, /abc1234/, 'the revision judged');
});
test('the table has one row per capability with traffic lights, and · where nothing is judged', () => {
  const { out } = run(result);
  const row = (n: string) => out.split('\n').find((l) => l.startsWith('| ' + n + ' ')) ?? '';
  assert.match(row('kaal-alpha'), /🟢.*🟢.*🔴.*🟢.*🟢.*🔴/);
  assert.match(row('kaal-beta'), /🟢.*🟢.*🟢.*🟢.*🟢.*🟢/);
  assert.match(row('kaal-delta'), /🟢.*🟢.*🟢.*🟢.*🔴.*🔴/, 'a violation outside shape and lanes turns the capability red');
  assert.match(row('kaal-epsilon'), /🟢.*🟢.*🟢.*🟢.*🟡.*🟡/, 'an UNKNOWN is never green');
  assert.doesNotMatch(row('kaal-epsilon'), /🟢\s*\|\s*$/, 'the overall light of an UNKNOWN is not green');
  assert.match(row('kaal-gamma'), /🔴.*🔴.*·.*·.*·.*🔴/);
  assert.match(out, /codeql\.yml.*🟢/); assert.match(out, /kaal-publishing\.yml.*🟡/);
});
test('a result without the extended fields is not rendered as a pass: the renderer fails', () => {
  assert.ok(existsSync(render), 'render-judgement.sh exists');
  const { code } = run({ outcome: 'PASS', findings: [] });
  assert.equal(code, 3, 'ERROR, not a table of nothing');
});
}

{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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

test('each capability with findings has them collapsed, one line per finding, and a green one has no block', () => {
  assert.ok(existsSync(render), 'render-judgement.sh exists');
  const { out } = run(result);
  const blocks = out.split('<details>').slice(1);
  assert.equal(blocks.length, 2, 'alpha and gamma only');
  const alpha = blocks.find((b) => b.includes('kaal-alpha')) ?? '';
  assert.match(alpha, /item 9/); assert.match(alpha, /kaal-alpha\.yml/); assert.match(alpha, /no row verify alpha standard/);
  assert.ok(!blocks.some((b) => b.includes('kaal-beta')), 'beta has no block');
  assert.equal((out.match(/<\/details>/g) ?? []).length, 2);
});
}

{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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
}

{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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

const src = readFileSync(join(repo, 'engineering/13-source/github/workflows/kaal-engineering.yml'), 'utf8');
test('the row uploads the JSON as the artifact workflow-judgement, with a pinned action', () => {
  const row = src.split('  observe-engineering-workflows:')[1]?.split(/\n  [A-Za-z0-9-]+:\s*\n/)[0] ?? '';
  assert.match(row, /actions\/upload-artifact@[0-9a-f]{40}/);
  assert.match(row, /name:\s*workflow-judgement/);
});
test('the summary ends with the fixed For agents line: artifact, how to fetch it, the standard and the finding fields', () => {
  assert.ok(existsSync(render), 'render-judgement.sh exists');
  const lines = run(result).out.trimEnd().split('\n');
  const last = lines[lines.length - 1];
  assert.match(last, /^For agents:/);
  assert.match(last, /workflow-judgement/); assert.match(last, /gh run download/);
  assert.match(last, /standard\.md/); assert.match(last, /expected/); assert.match(last, /observed/);
  assert.equal(last, run({ ...result, outcome: 'PASS' }).out.trimEnd().split('\n').pop(), 'the line is the same in every run');
});

// The row's step is run for real with a stub judge; the artifact file, the job output and the summary must be one judgement.
const lines = src.split('\n');
const rowText = () => { const i = lines.findIndex((l) => l === '  observe-engineering-workflows:'); if (i < 0) return ''; let j = i + 1; while (j < lines.length && !/^  [A-Za-z0-9-]+:\s*$/.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };
const stepScript = () => { const r = rowText().split('\n'); const i = r.findIndex((l) => /^ {8}run: \|\s*$/.test(l)); if (i < 0) return ''; const out: string[] = []; for (const l of r.slice(i + 1)) { if (l.trim() !== '' && !/^ {10}/.test(l)) break; out.push(l.slice(10)); } return out.join('\n'); };
const git = (cwd: string, ...a: string[]) => spawnSync('git', ['-c', 'user.email=t@example.org', '-c', 'user.name=t', ...a], { cwd, encoding: 'utf8' });
const fx = () => {
  const d = mkdtempSync(join(tmpdir(), 'chg67s-'));
  mkdirSync(join(d, 'main-checkout/.github/scripts'), { recursive: true });
  for (const p of [d, join(d, 'main-checkout')]) { git(p, 'init', '-q'); git(p, 'commit', '-q', '--allow-empty', '-m', 'x'); }
  mkdirSync(join(d, 'main-checkout/engineering/13-source/github/workflows'), { recursive: true });
  copyFileSync(join(repo, 'engineering/13-source/github/workflows/standard.md'), join(d, 'main-checkout/engineering/13-source/github/workflows/standard.md'));
  writeFileSync(join(d, 'main-checkout/.github/scripts/judge-workflows.sh'), '#!/usr/bin/env bash\ncat "$JUDGE_OUT"\nexit 1\n');
  if (existsSync(render)) copyFileSync(render, join(d, 'main-checkout/.github/scripts/render-judgement.sh'));
  writeFileSync(join(d, 'judged.json'), JSON.stringify(result));
  return d;
};
const go = (d: string) => { writeFileSync(join(d, 'out'), ''); writeFileSync(join(d, 'sum'), ''); const r = spawnSync('bash', ['-c', stepScript()], { cwd: d, encoding: 'utf8', env: { ...process.env, JUDGE_OUT: join(d, 'judged.json'), GITHUB_OUTPUT: join(d, 'out'), GITHUB_STEP_SUMMARY: join(d, 'sum') } }); return { code: r.status, stderr: r.stderr }; };
test('the artifact file, the job output and the summary are one judgement, with the revision of the delivery and of the judge', () => {
  assert.ok(stepScript(), 'the row has its step script');
  const d = fx();
  const r = go(d);
  assert.equal(r.code, 0, r.stderr);
  assert.ok(existsSync(join(d, 'workflow-judgement.json')), 'the step writes workflow-judgement.json');
  const file = JSON.parse(readFileSync(join(d, 'workflow-judgement.json'), 'utf8'));
  const out = readFileSync(join(d, 'out'), 'utf8').split('\n').find((l) => l.startsWith('result=')) ?? '';
  assert.deepEqual(file, JSON.parse(out.slice('result='.length)), 'the artifact is the job output result');
  assert.equal(file.artifact, git(d, 'rev-parse', 'HEAD').stdout.trim(), 'the revision of the delivery');
  assert.equal(file.judge, git(join(d, 'main-checkout'), 'rev-parse', 'HEAD').stdout.trim(), 'the revision of the judge');
  assert.equal(file.findings.length, result.findings.length);
  const sum = readFileSync(join(d, 'sum'), 'utf8');
  assert.match(sum, new RegExp('\\b' + result.counts.FAIL + ' FAIL'), 'the summary states the counts of the same file');
  assert.match(sum.trimEnd().split('\n').pop() ?? '', /^For agents:/);
  assert.match(rowText(), /path:\s*workflow-judgement\.json/, 'the upload step names that file');
});
test('a judgement file that cannot be written is ERROR: the step fails and never reports a success', () => {
  { const pre = go(fx()); assert.equal(pre.code, 0, 'precondition: an unobstructed step reports and succeeds: ' + pre.stderr); }
  const d = fx();
  mkdirSync(join(d, 'workflow-judgement.json'));
  const r = go(d);
  assert.notEqual(r.code, 0, 'the step must fail');
  assert.match(r.stderr + readFileSync(join(d, 'out'), 'utf8'), /ERROR/);
});
}

{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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

const conf = readFileSync(join(repo, 'engineering/.kaal/config/engineering.conf'), 'utf8');
test('engineering.conf lists the three github workflows as Engineering-owned', () => {
  const list = (conf.split('\n').find((l) => /^workflows\s*=/.test(l)) ?? '').split('=')[1]?.trim().split(/\s+/) ?? [];
  for (const f of ['github.yml', 'github-codeql.yml', 'github-dependency-review.yml']) assert.ok(list.includes(f), f);
});
test('the judge reports item 13 PASS for them on this repository', () => {
  const j = JSON.parse(spawnSync('bash', [judgeSh, repo], { encoding: 'utf8' }).stdout);
  for (const f of ['github.yml', 'github-codeql.yml', 'github-dependency-review.yml']) {
    const x = j.findings.find((q: any) => q.workflow === f && q.rule === 'workflow-owner');
    assert.equal(x?.verdict, 'PASS', f);
  }
});
}

{
// Green needs positive evidence for every applicable item (CPO, CHG67): an applicable item that is UNKNOWN without any finding of the capability must not yield green.
const good = [
  'name: KAAL alpha',
  'on: pull_request',
  'jobs:',
  '  identify-alpha-impact:\n    name: identify alpha impact\n    steps:\n      - run: |\n          decision=$(jq -nc \'{changed: true, files: [], rows: []}\')\n          echo "decision=$decision" >> "$GITHUB_OUTPUT"\n          echo "$decision" | jq . >> "$GITHUB_STEP_SUMMARY"',
  '  open-alpha-releases:\n    name: open alpha releases',
  '  open-alpha-changes:\n    name: open alpha changes',
  '  prepare-alpha:\n    name: prepare alpha',
  '  verify-alpha-proto:\n    name: verify alpha (proto)\n    if: ${{ vars.KAAL_ALPHA_LANES }}',
  '  verify-alpha-latest:\n    name: verify alpha (latest)\n    if: ${{ vars.KAAL_ALPHA_LANES }}',
  '  verify-alpha-standard:\n    name: verify alpha standard\n    steps:\n      - run: |\n          node --test packages/kaal-alpha/*.test.ts && rc=0 || rc=$?\n          outcome=PASS\n          [ "$rc" -eq 0 ] || outcome=FAIL\n          case "$outcome" in PASS|FAIL|UNKNOWN|ERROR) ;; *) outcome=ERROR ;; esac\n          result=$(jq -nc --arg outcome "$outcome" \'{outcome: $outcome, counts: {}, failed: [], artifact: ""}\')\n          echo "result=$result" >> "$GITHUB_OUTPUT"\n          echo "$result" | jq -r \'.outcome\' >> "$GITHUB_STEP_SUMMARY"\n          npm run test:source',
  '  verify-alpha:\n    name: verify alpha\n    if: always()\n    needs: [verify-alpha-proto, verify-alpha-latest]\n    env:\n      BINDING: ${{ vars.KAAL_ALPHA_BINDING }}\n    steps:\n      - run: bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}',
  '  planned-alpha-changes:\n    name: planned alpha changes\n    steps:\n      - run: npm run test:changes',
  '  planned-alpha-releases:\n    name: planned alpha releases\n    steps:\n      - run: npm run test:releases',
  '',
].join('\n');
const tree = (wfText: string, extra: Record<string, string> = {}) => ({
  'packages/kaal-alpha/package.json': JSON.stringify({ name: '@kaihacksai/kaal-alpha' }),
  '.github/.kaal/config/alpha.conf': '# alpha\n',
  'engineering/.kaal/config/engineering.conf': 'workflows =\n',
  '.github/workflows/kaal-alpha.yml': wfText,
  ...extra,
});
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
const judgeSh = join(repo, 'engineering/13-source/github/scripts/judge-workflows.sh');
const stdFile = join(repo, 'engineering/13-source/github/workflows/standard.md');
const put = (files: Record<string, string>, std: string) => { const d = mkdtempSync(join(tmpdir(), 'chg67g-')); mkdirSync(join(d, 'engineering/13-source/github/workflows'), { recursive: true }); writeFileSync(join(d, 'engineering/13-source/github/workflows/standard.md'), std); for (const [p, c] of Object.entries(files)) { mkdirSync(join(d, dirname(p)), { recursive: true }); writeFileSync(join(d, p), c); } return d; };
const alphaOf = (d: string) => JSON.parse(spawnSync('bash', [judgeSh, d], { encoding: 'utf8' }).stdout);
test('a conforming capability is green when every item of the standard is established', () => {
  const j = alphaOf(put(tree(good), readFileSync(stdFile, 'utf8')));
  const a = j.capabilities.find((c: any) => c.capability === 'kaal-alpha');
  assert.deepEqual([a.workflow, a.conf, a.shape, a.lanes, a.other, a.overall], ['PASS', 'PASS', 'PASS', 'PASS', 'PASS', 'PASS'], JSON.stringify(j.findings));
  assert.equal(j.counts.green, 1);
});
test('an applicable item that nothing establishes (no check for it) is UNKNOWN in the column and never green, though the capability has no finding', () => {
  const std = readFileSync(stdFile, 'utf8').trimEnd() + '\n\n14. **A later item without a check.** Nothing judges it yet.\n';
  const j = alphaOf(put(tree(good), std));
  assert.equal(j.findings.filter((f: any) => f.capability === 'kaal-alpha' || f.workflow === 'kaal-alpha.yml').filter((f: any) => f.verdict !== 'PASS').length, 0, 'the capability has no negative finding');
  const a = j.capabilities.find((c: any) => c.capability === 'kaal-alpha');
  assert.equal(a.other, 'UNKNOWN'); assert.equal(a.overall, 'UNKNOWN');
  assert.equal(j.counts.green, 0);
});
test('an item that is UNKNOWN only because of another workflow does not turn a conforming capability yellow', () => {
  const j = alphaOf(put(tree(good, { '.github/workflows/kaal-other.yml': 'name: KAAL other\non: pull_request\njobs:\n  x:\n    steps:\n      - run: somefn "$x" 2>&1 || true\n', 'engineering/.kaal/config/engineering.conf': 'workflows = kaal-other.yml\n' }), readFileSync(stdFile, 'utf8')));
  assert.ok(j.findings.some((f: any) => f.item === 5 && f.verdict === 'UNKNOWN'), 'precondition: item 5 is UNKNOWN for the other workflow');
  assert.equal(j.capabilities.find((c: any) => c.capability === 'kaal-alpha').overall, 'PASS');
});
}
