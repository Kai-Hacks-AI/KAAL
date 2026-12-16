/*---
id: TC741
guid: a9d75d1c-c583-406b-845c-8fc975a3307a
verifies: [89d23415-f8f3-47e1-8659-cf886b1fd59a]
---*/
// Change Test Case of CHG67: it dies with the Change (the standing Case TC743 carries the same scenarios on). The artifact and the For agents line.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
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
