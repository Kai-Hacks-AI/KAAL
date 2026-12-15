/*---
id: TC729
guid: 674f2035-5fa1-4c27-973d-93f75690c29d
verifies: [ef311606-a3a6-4d41-9966-0eabb1efb239]
---*/
// Change Test Case of CHG66: it dies with the Change (the same tests stand on in TC734). The row is read from the source workflow and its step script runs against a stub judge: the verdicts, the exit status and the summary.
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
const findings = [
  { workflow: 'kaal-hosts.yml', item: 4, rule: 'item', verdict: 'FAIL', reason: 'the summary is not written from the same value as the result output' },
  { capability: 'boots', rule: 'workflow-missing', verdict: 'FAIL', reason: 'the capability has no wired workflow boots.yml' },
  { workflow: 'kaal-publishing.yml', item: 5, rule: 'item', verdict: 'UNKNOWN', reason: 'an || true that cannot be classified' },
  { workflow: 'codeql.yml', item: 13, rule: 'workflow-owner', verdict: 'PASS', reason: 'owned by Engineering (engineering.conf)' },
];
const printed = (outcome: string, f = findings) => JSON.stringify({ outcome, items: [{ item: 1, verdict: 'PASS' }, { item: 4, verdict: outcome }], findings: f });

test('the row exists with its fixed name, waits for the decision, judges main\'s script over the delivery as data, and has no secret, no write and no concealed failure', () => {
  const r = row();
  assert.ok(r, 'the row verify-engineering-workflows is in the source workflow');
  assert.match(r, /^ {4}name: verify engineering workflows$/m);
  assert.match(r, /needs: identify-engineering-impact/);
  assert.match(r, /if: needs\.identify-engineering-impact\.outputs\.judge == 'true'/);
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
  assert.equal(s.result.row, 'verify engineering workflows');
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
  assert.match(s.summary, /### verify engineering workflows: FAIL/);
  for (const f of s.result.failed) assert.ok(s.summary.includes(f), 'the summary names ' + f);
  assert.ok(s.summary.includes(head(d)), 'the summary names the revision judged');
  assert.match(s.summary, /judge-workflows\.sh --standard /);
});
