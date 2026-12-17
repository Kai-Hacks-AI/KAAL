/*---
id: TC734
guid: c5c8e6c9-8fb1-472c-a73c-e60cc3da9a54
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Standing Test Case of the workflow standard (STD1), from engineering/CHG66: it stays after the Change. It holds the behaviour of the row `observe engineering workflows` (its verdicts, exit status and summary, the trigger by Engineering impact and by the capability inventory, the ownership of the workflow, the reproducibility of the result at a revision, and that a delivery cannot change the standard it is judged by). The step scripts are the real ones, extracted from the source workflow; the environment around them is faked.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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
  if (existsSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'))) copyFileSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'), sh.replace('judge-workflows.sh', 'render-judgement.sh'));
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
const findings = [
  { workflow: 'kaal-hosts.yml', item: 4, rule: 'item', verdict: 'FAIL', reason: 'the summary is not written from the same value as the result output' },
  { capability: 'boots', rule: 'workflow-missing', verdict: 'FAIL', reason: 'the capability has no wired workflow boots.yml' },
  { workflow: 'kaal-publishing.yml', item: 5, rule: 'item', verdict: 'UNKNOWN', reason: 'an || true that cannot be classified' },
  { workflow: 'codeql.yml', item: 13, rule: 'workflow-owner', verdict: 'PASS', reason: 'owned by Engineering (engineering.conf)' },
];
const printed = (outcome: string, f = findings) => JSON.stringify({ outcome, items: [{ item: 1, verdict: 'PASS' }, { item: 4, verdict: outcome }], findings: f, capabilities: [], engineering: [], counts: { FAIL: f.filter((x) => x.verdict === 'FAIL').length, UNKNOWN: f.filter((x) => x.verdict === 'UNKNOWN').length, PASS: f.filter((x) => x.verdict === 'PASS').length, findings: f.length, capabilities: 0, green: 0 } });

test('the row exists with its fixed name, waits for the decision, judges main\'s script over the delivery as data, and has no secret, no write and no concealed failure', () => {
  const r = row();
  assert.ok(r, 'the row observe-engineering-workflows is in the source workflow');
  assert.match(r, /^ {4}name: observe engineering workflows$/m);
  assert.match(r, /needs: observe-engineering\b/);
  assert.doesNotMatch(r, /^ {4}if:/m); // the row always runs (CHG69)
  assert.match(r, /^ {8}id: judge$/m);
  assert.equal((r.match(/uses: actions\/checkout@/g) ?? []).length, 2, 'the delivery and main are checked out');
  assert.equal((r.match(/persist-credentials: false/g) ?? []).length, 2);
  assert.match(r, /ref: main\n\s+path: main-checkout/);
  assert.match(script(), /bash main-checkout\/\.github\/scripts\/judge-workflows\.sh --standard main-checkout\/engineering\/13-source\/github\/workflows\/standard\.md \./);
  for (const bad of [/secrets\./, /continue-on-error/, /\|\| *true/, /\bnpm (install|ci)\b/, /permissions:/]) assert.doesNotMatch(r, bad);
  assert.doesNotMatch(src, /pull_request_target/);
  assert.match(src, /^permissions:\n  contents: read$/m, 'the workflow grants read only');
});

test('a FAIL of the judge is reported as FAIL with its counts, the open findings, the revision and the judge, and the step succeeds (the row blocks nothing)', () => {
  const d = fixture({ stub: { rc: 1, out: '' } });
  writeFileSync(join(d, 'judged.json'), printed('FAIL'));
  const s = step(d, { JUDGE_RC: '1', JUDGE_OUT: join(d, 'judged.json') });
  assert.equal(s.code, 0, 'reporting a FAIL is not a failed job: ' + s.stderr);
  assert.ok(s.result, 'a result is written');
  assert.equal(s.result.row, 'observe engineering workflows');
  assert.equal(s.result.outcome, 'FAIL');
  assert.deepEqual(s.result.counts, { findings: 4, fail: 2, unknown: 1, items: 2 });
  assert.deepEqual(s.result.failed, ['item 4: kaal-hosts.yml', 'workflow-missing: boots', 'item 5: kaal-publishing.yml']);
  assert.equal(s.result.artifact, head(d));
  assert.equal(s.result.judge, head(join(d, 'main-checkout')));
  assert.equal(s.result.os, 'Linux');
});

test('PASS and UNKNOWN of the judge are reported as they are, and neither fails the step', () => {
  const d = fixture({ stub: { rc: 0, out: '' } });
  writeFileSync(join(d, 'judged.json'), printed('PASS', [findings[3]]));
  const pass = step(d, { JUDGE_RC: '0', JUDGE_OUT: join(d, 'judged.json') });
  assert.equal(pass.result?.outcome, 'PASS'); assert.equal(pass.code, 0); assert.deepEqual(pass.result?.failed, []);
  writeFileSync(join(d, 'judged.json'), printed('UNKNOWN', [findings[2]]));
  const unknown = step(d, { JUDGE_RC: '2', JUDGE_OUT: join(d, 'judged.json') });
  assert.equal(unknown.result?.outcome, 'UNKNOWN'); assert.equal(unknown.code, 0);
});

test('a judge that cannot run or cannot be read is ERROR and fails the step, never a PASS', () => {
  const missing = fixture(null);
  const m = step(missing);
  assert.equal(m.result?.outcome, 'ERROR'); assert.notEqual(m.code, 0);
  const d = fixture({ stub: { rc: 0, out: '' } });
  writeFileSync(join(d, 'judged.json'), 'not json at all');
  const garbage = step(d, { JUDGE_RC: '0', JUDGE_OUT: join(d, 'judged.json') });
  assert.equal(garbage.result?.outcome, 'ERROR'); assert.notEqual(garbage.code, 0);
  writeFileSync(join(d, 'judged.json'), printed('PASS', []));
  const disagree = step(d, { JUDGE_RC: '1', JUDGE_OUT: join(d, 'judged.json') });
  assert.equal(disagree.result?.outcome, 'ERROR', 'a printed PASS with exit 1 is not trusted'); assert.notEqual(disagree.code, 0);
  const crash = step(d, { JUDGE_RC: '3', JUDGE_OUT: join(d, 'judged.json') });
  assert.equal(crash.result?.outcome, 'ERROR'); assert.notEqual(crash.code, 0);
});

test('the summary is written from the same value as the result: outcome, counts, every open finding, the revision and the way to reproduce', () => {
  const d = fixture({ stub: { rc: 1, out: '' } });
  writeFileSync(join(d, 'judged.json'), printed('FAIL'));
  const s = step(d, { JUDGE_RC: '1', JUDGE_OUT: join(d, 'judged.json') });
  assert.ok(s.result, 'a result is written');
  assert.match(s.summary, /### observe engineering workflows: FAIL/);
  for (const f of s.result.failed) assert.ok(s.summary.includes(f), 'the summary names ' + f);
  assert.ok(s.summary.includes(head(d)), 'the summary names the revision judged');
  assert.match(s.summary, /judge-workflows\.sh --standard /);
});
}

{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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
  if (existsSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'))) copyFileSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'), sh.replace('judge-workflows.sh', 'render-judgement.sh'));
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
}

{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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
  if (existsSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'))) copyFileSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'), sh.replace('judge-workflows.sh', 'render-judgement.sh'));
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
}

{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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
  if (existsSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'))) copyFileSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'), sh.replace('judge-workflows.sh', 'render-judgement.sh'));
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
}

{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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
  if (existsSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'))) copyFileSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'), sh.replace('judge-workflows.sh', 'render-judgement.sh'));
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

const standardPath = join(repo, 'engineering/13-source/github/workflows/standard.md');
const std = readFileSync(standardPath, 'utf8');
// A delivery whose own copy of the standard has been weakened (item 4 removed) and extended (an item 14 added), with a workflow that breaks item 4.
const weakened = std.split('\n').filter((l) => !/^4\. \*\*/.test(l)).concat(['14. **A new rule of the delivery.** Nothing of main.']).join('\n');
const broken = [
  'name: KAAL alpha', 'on: pull_request', 'jobs:',
  '  verify-alpha-standard:', '    name: verify alpha standard', '    steps:',
  '      - run: |', '          result=$(jq -nc \'{outcome: "PASS"}\')', '          echo "result=$result" >> "$GITHUB_OUTPUT"', '',
].join('\n');
const alphaTree = (standard: string) => {
  const d = fixture({ real: true });
  put(d, 'engineering/13-source/github/workflows/standard.md', standard);
  put(d, 'engineering/.kaal/config/engineering.conf', 'workflows =\n');
  put(d, 'packages/kaal-alpha/package.json', pkgJson);
  put(d, '.github/workflows/kaal-alpha.yml', broken);
  git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'tree');
  return d;
};
const pkgJson = JSON.stringify({ name: '@kaihacksai/kaal-alpha' });
const mainStd = (d: string) => join(d, 'main-checkout/engineering/13-source/github/workflows/standard.md');
const run = (d: string, args: string[]) => { const r = spawnSync('bash', [join(d, 'main-checkout/.github/scripts/judge-workflows.sh'), ...args, d], { encoding: 'utf8' }); return { code: r.status, out: r.stdout }; };

test('the judge takes the standard it is given: the weakened standard of the delivery no longer decides the verdict', () => {
  const d = alphaTree(weakened);
  const own = JSON.parse(run(d, []).out); const given = JSON.parse(run(d, ['--standard', mainStd(d)]).out);
  assert.ok(!own.items.some((i: any) => i.item === 4), 'without the option the delivery\'s own standard is read (the weakened one has no item 4)');
  assert.ok(given.items.some((i: any) => i.item === 4 && i.verdict === 'FAIL'), 'with main\'s standard item 4 is judged and FAIL');
  assert.ok(!given.items.some((i: any) => i.item === 14), 'an item the delivery invents is not judged');
});

test('the same findings come out whether the delivery weakens its standard or not', () => {
  const intact = JSON.parse(run(alphaTree(std), ['--standard', standardPath]).out);
  const changed = JSON.parse(run(alphaTree(weakened), ['--standard', standardPath]).out);
  assert.deepEqual(changed, intact);
});

test('the real step passes main\'s standard, so a weakened standard of the delivery cannot turn the recorded verdict', () => {
  const intact = step(alphaTree(std)); const changed = step(alphaTree(weakened));
  assert.ok(intact.result && changed.result, 'both runs wrote a result');
  assert.equal(changed.result.outcome, 'FAIL');
  for (const k of ['outcome', 'counts', 'failed', 'findings']) assert.deepEqual(changed.result[k], intact.result[k], k);
  assert.ok(changed.result.failed.some((f: string) => f.startsWith('item 4:')), 'item 4 stays an open finding');
});

test('the result still names the delivery revision and the revision of main whose judge and standard decided it', () => {
  const d = alphaTree(weakened);
  const { result } = step(d);
  assert.equal(result.artifact, head(d));
  assert.equal(result.judge, head(join(d, 'main-checkout')));
});
}
{
const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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
  if (existsSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'))) copyFileSync(join(repo, 'engineering/13-source/github/scripts/render-judgement.sh'), sh.replace('judge-workflows.sh', 'render-judgement.sh'));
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
const withJudge = (printedJson: string, rc: number) => { const d = fixture({ stub: { rc, out: '' } }); writeFileSync(join(d, 'judged.json'), printedJson); return { d, env: { JUDGE_RC: String(rc), JUDGE_OUT: join(d, 'judged.json') } }; };
const asError = (r: ReturnType<typeof step>) => { assert.notEqual(r.code, 0, 'the step fails'); assert.equal(r.result?.outcome, 'ERROR', 'the result says ERROR'); assert.notEqual(r.result?.outcome, 'PASS'); };

test('reporting integrity: a judge that prints only an outcome, with no items and findings, is ERROR and fails the step', () => {
  const { d, env } = withJudge('{"outcome":"PASS"}', 0);
  asError(step(d, env));
});

test('reporting integrity: a verdict whose items or findings are malformed is ERROR', () => {
  for (const bad of ['{"outcome":"PASS","items":[],"findings":{}}', '{"outcome":"PASS","findings":[]}', '{"outcome":"FAIL","items":[],"findings":[{"verdict":"MAYBE"}]}', '{"outcome":"FAIL","items":"x","findings":[]}', '[]', 'null']) {
    const { d, env } = withJudge(bad, bad.includes('"FAIL"') ? 1 : 0);
    asError(step(d, env));
  }
});

test('reporting integrity: a tool that fails while the result is built cannot produce a successful step', () => {
  const { d, env } = withJudge(JSON.stringify({ outcome: 'FAIL', items: [{ item: 4, verdict: 'FAIL' }], findings: [{ item: 4, workflow: 'a.yml', rule: 'item', verdict: 'FAIL', reason: 'r' }] }), 1);
  mkdirSync(join(d, 'bin')); writeFileSync(join(d, 'bin/jq'), '#!/bin/sh\nexit 1\n'); chmodSync(join(d, 'bin/jq'), 0o755);
  const r = step(d, { ...env, PATH: join(d, 'bin') + ':' + process.env.PATH });
  assert.notEqual(r.code, 0, 'the step fails');
  assert.doesNotMatch(r.summary, /### observe engineering workflows: (PASS|FAIL|UNKNOWN)/);
});

test('reporting integrity: an output or a summary that cannot be written fails the step', () => {
  const { d, env } = withJudge('{"outcome":"PASS","items":[],"findings":[]}', 0);
  const noOutput = step(d, { ...env, GITHUB_OUTPUT: join(d, 'no-such-folder/out') });
  assert.notEqual(noOutput.code, 0, 'an unwritable GITHUB_OUTPUT fails the step');
  const noSummary = step(d, { ...env, GITHUB_STEP_SUMMARY: join(d, 'no-such-folder/sum') });
  assert.notEqual(noSummary.code, 0, 'an unwritable GITHUB_STEP_SUMMARY fails the step');
});

test('reporting integrity: a complete valid PASS, FAIL or UNKNOWN stays non-blocking', () => {
  for (const [out, rc, outcome] of [['PASS', 0, 'PASS'], ['FAIL', 1, 'FAIL'], ['UNKNOWN', 2, 'UNKNOWN']] as const) {
    const { d, env } = withJudge(JSON.stringify({ outcome: out, items: [{ item: 1, verdict: out }], findings: out === 'PASS' ? [] : [{ item: 1, workflow: 'a.yml', rule: 'item', verdict: out, reason: 'r' }], capabilities: [], engineering: [], counts: { FAIL: 0, UNKNOWN: 0, PASS: 0, findings: 0, capabilities: 0, green: 0 } }), rc);
    const r = step(d, env);
    assert.equal(r.code, 0); assert.equal(r.result?.outcome, outcome);
  }
});
}
