/*---
id: TC732
guid: 8bc4a896-12b7-4cf3-9815-a075f23ee469
verifies: [6fbb85bf-f353-4761-a1aa-af75fd76b993]
---*/
// Change Test Case of CHG66: it dies with the Change (the same tests stand on in TC734). The real judge and the real step script, on a small tree, run twice.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const sourcePath = 'engineering/13-source/github/workflows/kaal-engineering.yml';
const src = existsSync(join(repo, sourcePath)) ? readFileSync(join(repo, sourcePath), 'utf8') : '';
const lines = src.split('\n');
// The row `observe engineering workflows` of the source workflow, and the script of its step `judge`.
const row = () => { const i = lines.findIndex((l) => l === '  observe-engineering-workflows:'); if (i < 0) return ''; let j = i + 1; while (j < lines.length && !/^  [A-Za-z0-9-]+:\s*$/.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };
const script = () => { const r = row().split('\n'); const i = r.findIndex((l) => /^ {8}run: \|\s*$/.test(l)); if (i < 0) return ''; const out: string[] = []; for (const l of r.slice(i + 1)) { if (l.trim() !== '' && !/^ {10}/.test(l)) break; out.push(l.slice(10)); } return out.join('\n'); };
const git = (cwd: string, ...a: string[]) => spawnSync('git', ['-c', 'user.email=t@example.org', '-c', 'user.name=t', ...a], { cwd, encoding: 'utf8' });
const put = (d: string, p: string, c: string) => { mkdirSync(join(d, dirname(p)), { recursive: true }); writeFileSync(join(d, p), c); };
// The environment is faked (a delivery checkout and a checkout of main, each a git repository, the two files GitHub provides for output and summary); the step script is the real one from the source workflow.
const fixture = (judge: { stub?: { rc: number; out: string }; real?: boolean } | null) => {
  const d = mkdtempSync(join(tmpdir(), 'chg66-'));
  mkdirSync(join(d, 'main-checkout/.github/scripts'), { recursive: true });
  for (const p of [d, join(d, 'main-checkout')]) { git(p, 'init', '-q'); git(p, 'commit', '-q', '--allow-empty', '-m', 'x'); }
  copyFileSync(join(repo, 'engineering/13-source/github/workflows/standard.md'), (mkdirSync(join(d, 'main-checkout/engineering/13-source/github/workflows'), { recursive: true }), join(d, 'main-checkout/engineering/13-source/github/workflows/standard.md')));
  const sh = join(d, 'main-checkout/.github/scripts/judge-workflows.sh');
  if (judge?.stub) writeFileSync(sh, '#!/usr/bin/env bash\ncat "$JUDGE_OUT"\nexit "$JUDGE_RC"\n');
  if (judge?.real) copyFileSync(join(repo, 'engineering/13-source/github/scripts/judge-workflows.sh'), sh);
  return d;
};
const step = (d: string, env: Record<string, string> = {}) => {
  rmSafe(join(d, 'out')); rmSafe(join(d, 'sum'));
  const r = spawnSync('bash', ['-c', script()], { cwd: d, encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: join(d, 'out'), GITHUB_STEP_SUMMARY: join(d, 'sum'), ...env } });
  const out = existsSync(join(d, 'out')) ? readFileSync(join(d, 'out'), 'utf8') : '';
  const line = out.split('\n').find((l) => l.startsWith('result=')) ?? '';
  let result: any = null; try { result = JSON.parse(line.slice('result='.length)); } catch { /* no result */ }
  return { code: r.status, result, summary: existsSync(join(d, 'sum')) ? readFileSync(join(d, 'sum'), 'utf8') : '', stderr: r.stderr };
};
const rmSafe = (p: string) => { try { writeFileSync(p, ''); } catch { /* none */ } };
const head = (d: string) => git(d, 'rev-parse', 'HEAD').stdout.trim();

const judgedTree = () => {
  const d = fixture({ real: true });
  put(d, 'engineering/13-source/github/workflows/standard.md', readFileSync(join(repo, 'engineering/13-source/github/workflows/standard.md'), 'utf8'));
  put(d, 'engineering/.kaal/config/engineering.conf', 'workflows =\n');
  put(d, '.github/workflows/broken.yml', 'name: broken\non: push\njobs: {}\n');
  git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'tree');
  return d;
};
const judgeRun = (d: string) => spawnSync('bash', [join(d, 'main-checkout/.github/scripts/judge-workflows.sh'), d], { encoding: 'utf8' });

test('the real judge gives the same output and exit status for the same revision, twice', () => {
  const d = judgedTree();
  const a = judgeRun(d); const b = judgeRun(d);
  assert.ok(a.stdout.trim().startsWith('{'), 'the judge printed JSON');
  assert.equal(a.stdout, b.stdout); assert.equal(a.status, b.status);
});

test('the real step records the same result for the same revision, twice, naming the revision and the judge, and its counts are the judge\'s own', () => {
  const d = judgedTree();
  const first = step(d); const second = step(d);
  assert.ok(first.result, 'a result is written');
  assert.deepEqual(first.result, second.result, 'nothing in the result changes between two runs of one revision');
  assert.equal(first.result.artifact, head(d));
  assert.equal(first.result.judge, head(join(d, 'main-checkout')));
  const by = JSON.parse(judgeRun(d).stdout);
  assert.equal(first.result.outcome, by.outcome);
  assert.equal(first.result.counts.findings, by.findings.length);
  assert.equal(first.result.counts.fail, by.findings.filter((f: any) => f.verdict === 'FAIL').length);
  assert.ok(first.result.counts.fail > 0, 'the broken workflow is a finding, not hidden');
  assert.doesNotMatch(JSON.stringify(first.result), /\d{4}-\d\d-\d\dT|GITHUB_RUN/, 'no time and no run number in the result');
});

test('no baseline, tolerance or exemption file is read by the row or kept for it', () => {
  assert.doesNotMatch(row(), /baseline|tolerat|allowlist|exempt|ignore/i);
  const conf = readFileSync(join(repo, 'engineering/.kaal/config/engineering.conf'), 'utf8');
  assert.doesNotMatch(conf, /baseline|tolerat|exempt/i);
});
