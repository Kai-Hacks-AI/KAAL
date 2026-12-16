/*---
id: TC730
guid: bf6d7ea7-6629-4d05-96f4-e5e5b2cd62ac
verifies: [f57026f8-3237-47e5-9b46-e1e147fa1af2]
---*/
// Change Test Case of CHG66: it dies with the Change (the same tests stand on in TC734). The decision lists the row; the real impact.sh and the real identify step decide when it runs: Engineering touched, or the capability inventory changed.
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

// The script of a step of a job of the source workflow (the step script is the real one; the environment around it is faked).
const stepScript = (jobId: string, stepId: string) => {
  const i = lines.findIndex((l) => l === '  ' + jobId + ':'); if (i < 0) return '';
  let j = i + 1; while (j < lines.length && !/^  [A-Za-z0-9-]+:\s*$/.test(lines[j])) j++;
  const r = lines.slice(i, j); const s = r.findIndex((l) => l === '        id: ' + stepId); if (s < 0) return '';
  const k = r.findIndex((l, n) => n > s && /^ {8}run: \|\s*$/.test(l)); if (k < 0) return '';
  const out: string[] = []; for (const l of r.slice(k + 1)) { if (l.trim() !== '' && !/^ {10}/.test(l)) break; out.push(l.slice(10)); } return out.join('\n');
};
// A delivery: a base commit and a head commit on top of it (the pull request merge result has the base as its first parent), and a checkout of main with the real impact.sh and the real confs of Engineering.
const delivery = (base: Record<string, string>, head: Record<string, string | null>) => {
  const d = mkdtempSync(join(tmpdir(), 'chg66-delivery-'));
  git(d, 'init', '-q');
  for (const [p, c] of Object.entries(base)) put(d, p, c);
  git(d, 'add', '-A'); git(d, 'commit', '-q', '--allow-empty', '-m', 'base');
  for (const [p, c] of Object.entries(head)) { if (c === null) spawnSync('rm', ['-rf', join(d, p)]); else put(d, p, c); }
  git(d, 'add', '-A'); git(d, 'commit', '-q', '--allow-empty', '-m', 'head');
  const m = join(d, '..', 'main-' + Math.random().toString(36).slice(2));
  mkdirSync(join(m, '.github/scripts'), { recursive: true });
  copyFileSync(join(repo, 'engineering/13-source/github/scripts/impact.sh'), join(m, '.github/scripts/impact.sh'));
  mkdirSync(join(m, '.github/.kaal/config'), { recursive: true });
  copyFileSync(join(repo, 'engineering/13-source/github/config/engineering.github.conf'), join(m, '.github/.kaal/config/engineering.conf'));
  put(m, 'engineering/.kaal/config/engineering.conf', readFileSync(join(repo, 'engineering/.kaal/config/engineering.conf'), 'utf8'));
  spawnSync('cp', ['-r', m, join(d, 'main-checkout')]);
  return d;
};
const identify = (d: string) => {
  const r = spawnSync('bash', ['-c', stepScript('change-engineering', 'identify')], { cwd: d, encoding: 'utf8', env: { ...process.env, EVENT_NAME: 'pull_request', BASE_SHA: '', RUNNER_TEMP: d, GITHUB_OUTPUT: join(d, 'out'), GITHUB_STEP_SUMMARY: join(d, 'sum') } });
  const out = existsSync(join(d, 'out')) ? readFileSync(join(d, 'out'), 'utf8') : '';
  const o = (k: string) => out.split('\n').find((l) => l.startsWith(k + '='))?.slice(k.length + 1);
  const decision = JSON.parse(o('decision') ?? 'null');
  return { code: r.status, changed: o('changed'), judge: o('judge'), decision, stderr: r.stderr };
};
const pkg = (n: string) => JSON.stringify({ name: '@kaihacksai/' + n });
const rowRuns = (decision: any, name: string) => decision?.rows.find((r: any) => r.name === name)?.runs;

test('the identify decision lists observe engineering workflows, and the row waits for the judge output of identify', () => {
  assert.match(src, /name: "observe engineering workflows", runs: true/);
  assert.match(row(), /needs: observe-engineering\b/);
  assert.doesNotMatch(row(), /^ {4}if:/m); // the row always runs (CHG69)
});

test('the real impact.sh says Engineering is touched for the workflows, the confs and the judge, and not for a package alone', () => {
  const m = mkdtempSync(join(tmpdir(), 'chg66-main-'));
  copyFileSync(join(repo, 'engineering/13-source/github/config/engineering.github.conf'), (mkdirSync(join(m, '.github/.kaal/config'), { recursive: true }), join(m, '.github/.kaal/config/engineering.conf')));
  put(m, 'engineering/.kaal/config/engineering.conf', readFileSync(join(repo, 'engineering/.kaal/config/engineering.conf'), 'utf8'));
  const ask = (path: string) => { const r = spawnSync('bash', [join(repo, 'engineering/13-source/github/scripts/impact.sh'), '--main', m, '--capability', 'engineering', path], { encoding: 'utf8' }); return { code: r.status, impact: JSON.parse(r.stdout).impact }; };
  for (const p of ['.github/workflows/kaal-hosts.yml', '.github/.kaal/config/engineering.conf', 'engineering/13-source/github/scripts/judge-workflows.sh', 'engineering/13-source/github/workflows/standard.md']) assert.deepEqual(ask(p), { code: 0, impact: true }, p);
  assert.deepEqual(ask('packages/kaal-tests/src/index.ts'), { code: 0, impact: false });
});

test('trigger: a capability added under packages/ runs the judge row and nothing else of Engineering', () => {
  const d = delivery({ 'packages/kaal-old/package.json': pkg('kaal-old') }, { 'packages/kaal-new/package.json': pkg('kaal-new') });
  const r = identify(d);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.judge, 'true'); assert.equal(r.changed, 'false');
  assert.deepEqual(r.decision.inventory, { added: ['kaal-new'], removed: [] });
  assert.equal(rowRuns(r.decision, 'observe engineering workflows'), true);
  assert.equal(rowRuns(r.decision, 'observe engineering standard'), true);
});

test('trigger: a capability removed from packages/ runs the judge row, a renamed one lists both names', () => {
  const removed = identify(delivery({ 'packages/kaal-old/package.json': pkg('kaal-old'), 'packages/kaal-two/package.json': pkg('kaal-two') }, { 'packages/kaal-old': null }));
  assert.equal(removed.judge, 'true'); assert.deepEqual(removed.decision.inventory, { added: [], removed: ['kaal-old'] });
  const renamed = identify(delivery({ 'packages/kaal-old/package.json': pkg('kaal-old') }, { 'packages/kaal-old': null, 'packages/kaal-renamed/package.json': pkg('kaal-renamed') }));
  assert.equal(renamed.judge, 'true'); assert.deepEqual(renamed.decision.inventory, { added: ['kaal-renamed'], removed: ['kaal-old'] });
});

test('trigger: an ordinary change inside an existing package does not set the judge output, and the observe rows run anyway', () => {
  const r = identify(delivery({ 'packages/kaal-old/package.json': pkg('kaal-old') }, { 'packages/kaal-old/src/index.ts': 'export {};\n' }));
  assert.equal(r.code, 0, r.stderr);
  assert.equal(r.judge, 'false'); assert.equal(r.changed, 'false');
  assert.deepEqual(r.decision.inventory, { added: [], removed: [] });
  assert.equal(rowRuns(r.decision, 'observe engineering workflows'), true);
});

test('trigger: a change under .github/ or engineering/ runs the judge row and the other Engineering rows, as before', () => {
  const r = identify(delivery({ 'packages/kaal-old/package.json': pkg('kaal-old') }, { '.github/workflows/kaal-hosts.yml': 'name: KAAL hosts\n' }));
  assert.equal(r.judge, 'true'); assert.equal(r.changed, 'true');
  assert.equal(rowRuns(r.decision, 'observe engineering workflows'), true);
  assert.equal(rowRuns(r.decision, 'observe engineering standard'), true);
});
