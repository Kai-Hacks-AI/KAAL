/*---
id: TC731
guid: e60a988f-6e58-4049-ab72-1356336d4d80
verifies: [8bf2a3f4-338a-4ba7-87b8-b541aac80900]
---*/
// Change Test Case of CHG66: it dies with the Change (the same tests stand on in TC734). The real judge over a tree with kaal-engineering.yml wired.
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

// A repository root with the real judge, the real standard, the real source of kaal-engineering.yml wired as a workflow and the real conf of Engineering.
const tree = () => {
  const d = mkdtempSync(join(tmpdir(), 'chg66-tree-'));
  put(d, 'engineering/13-source/github/workflows/standard.md', readFileSync(join(repo, 'engineering/13-source/github/workflows/standard.md'), 'utf8'));
  put(d, '.github/workflows/kaal-engineering.yml', src);
  put(d, 'engineering/.kaal/config/engineering.conf', readFileSync(join(repo, 'engineering/.kaal/config/engineering.conf'), 'utf8'));
  return d;
};
const judge = (d: string) => { const r = spawnSync('bash', [join(repo, 'engineering/13-source/github/scripts/judge-workflows.sh'), d], { encoding: 'utf8' }); let result: any = null; try { result = JSON.parse(r.stdout); } catch { /* no judge */ } return { code: r.status, result }; };

test('the judge reports nothing FAIL or UNKNOWN for kaal-engineering.yml, and item 13 names it as owned by Engineering', () => {
  const { result } = judge(tree());
  assert.ok(result, 'the judge printed a result');
  const own = (result.findings as any[]).filter((f) => f.workflow === 'kaal-engineering.yml');
  assert.deepEqual(own.filter((f) => f.verdict !== 'PASS'), [], 'no open finding of the workflow the Change wires');
  assert.equal(own.find((f) => f.rule === 'workflow-owner')?.verdict, 'PASS');
});

test('the Engineering conf lists kaal-engineering.yml in its workflows, next to the ones it already owns', () => {
  const conf = readFileSync(join(repo, 'engineering/.kaal/config/engineering.conf'), 'utf8');
  const owned = (conf.match(/^workflows *=(.*)$/m)?.[1] ?? '').trim().split(/\s+/);
  for (const f of ['kaal-engineering.yml', 'codeql.yml', 'dependency-review.yml', 'kaal-publishing.yml']) assert.ok(owned.includes(f), f + ' is listed');
});
