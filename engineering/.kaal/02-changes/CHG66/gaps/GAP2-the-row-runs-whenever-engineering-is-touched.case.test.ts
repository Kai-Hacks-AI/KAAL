/*---
id: TC730
guid: bf6d7ea7-6629-4d05-96f4-e5e5b2cd62ac
verifies: [f57026f8-3237-47e5-9b46-e1e147fa1af2]
---*/
// Change Test Case of CHG66: it dies with the Change (the same tests stand on in TC734). The decision lists the row and the real impact.sh decides when Engineering is touched.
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
// The row `verify engineering workflows` of the source workflow, and the script of its step `judge`.
const row = () => { const i = lines.findIndex((l) => l === '  verify-engineering-workflows:'); if (i < 0) return ''; let j = i + 1; while (j < lines.length && !/^  [A-Za-z0-9-]+:\s*$/.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };
const script = () => { const r = row().split('\n'); const i = r.findIndex((l) => /^ {8}run: \|\s*$/.test(l)); if (i < 0) return ''; const out: string[] = []; for (const l of r.slice(i + 1)) { if (l.trim() !== '' && !/^ {10}/.test(l)) break; out.push(l.slice(10)); } return out.join('\n'); };
const git = (cwd: string, ...a: string[]) => spawnSync('git', ['-c', 'user.email=t@example.org', '-c', 'user.name=t', ...a], { cwd, encoding: 'utf8' });
const put = (d: string, p: string, c: string) => { mkdirSync(join(d, dirname(p)), { recursive: true }); writeFileSync(join(d, p), c); };
// The environment is faked (a delivery checkout and a checkout of main, each a git repository, the two files GitHub provides for output and summary); the step script is the real one from the source workflow.
const fixture = (judge: { stub?: { rc: number; out: string }; real?: boolean } | null) => {
  const d = mkdtempSync(join(tmpdir(), 'chg66-'));
  mkdirSync(join(d, 'main-checkout/.github/scripts'), { recursive: true });
  for (const p of [d, join(d, 'main-checkout')]) { git(p, 'init', '-q'); git(p, 'commit', '-q', '--allow-empty', '-m', 'x'); }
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

test('the identify row lists verify engineering workflows among its rows and runs it exactly when Engineering is touched', () => {
  assert.match(src, /name: "verify engineering workflows", runs: \(\.impact == true\)/);
  assert.match(row(), /needs: identify-engineering-impact/);
});

test('the real impact.sh says Engineering is touched for the workflows, the confs and the judge, and not for a package alone', () => {
  const m = mkdtempSync(join(tmpdir(), 'chg66-main-'));
  copyFileSync(join(repo, 'engineering/13-source/github/config/engineering.github.conf'), (mkdirSync(join(m, '.github/.kaal/config'), { recursive: true }), join(m, '.github/.kaal/config/engineering.conf')));
  put(m, 'engineering/.kaal/config/engineering.conf', readFileSync(join(repo, 'engineering/.kaal/config/engineering.conf'), 'utf8'));
  const ask = (path: string) => { const r = spawnSync('bash', [join(repo, 'engineering/13-source/github/scripts/impact.sh'), '--main', m, '--capability', 'engineering', path], { encoding: 'utf8' }); return { code: r.status, impact: JSON.parse(r.stdout).impact }; };
  for (const p of ['.github/workflows/kaal-hosts.yml', '.github/.kaal/config/engineering.conf', 'engineering/13-source/github/scripts/judge-workflows.sh', 'engineering/13-source/github/workflows/standard.md']) assert.deepEqual(ask(p), { code: 0, impact: true }, p);
  assert.deepEqual(ask('packages/kaal-tests/src/index.ts'), { code: 0, impact: false });
});
