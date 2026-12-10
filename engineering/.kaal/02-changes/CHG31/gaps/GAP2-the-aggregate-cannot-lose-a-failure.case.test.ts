/*---
id: TC605
guid: bfb81ceb-fb6b-49e0-80e1-fa56ca179242
verifies: [cfd71420-8cd7-4591-8fee-ff029ec40c80]
---*/
// Change Case of CHG31 (GAP2): it dies with the Change. It cuts the aggregate block out of kaal-releases.yml and runs it over stub packages with a stub planned-check.sh.
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const file = new URL('../../../wiring/workflows/kaal-releases.yml', import.meta.url);
const workflow = existsSync(file) ? readFileSync(file, 'utf8') : '';
const a = workflow.indexOf('# aggregate-begin');
const b = workflow.indexOf('# aggregate-end', a);
const block = a >= 0 && b > a ? workflow.slice(a, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n') : '';

// Each stub package behaves as its name after the dash says: pass | fail | unknown | error | crash (exit 1, no result) | liar (result PASS, exit 1) | liar2 (result ERROR, exit 0) | junk (result is not JSON, exit 0).
const run = (names: string[]) => {
  const root = mkdtempSync(join(tmpdir(), 'chg31-agg-'));
  mkdirSync(join(root, 'engineering/.kaal/wiring/workflows'), { recursive: true });
  for (const n of names) { mkdirSync(join(root, 'packages/kaal-' + n), { recursive: true }); writeFileSync(join(root, 'packages/kaal-' + n, 'package.json'), '{"name":"kaal-' + n + '"}'); }
  const stub = [
    '#!/usr/bin/env bash',
    'pkg=$(basename "$1"); kind=${pkg#kaal-}',
    'res() { printf \'result={"row":"planned %s releases","outcome":"%s","reason":"r","counts":{"tests":0,"pass":0,"fail":0,"skipped":0,"todo":0},"failed":[]}\\n\' "$kind" "$1" >> "$GITHUB_OUTPUT"; }',
    'case "$kind" in',
    '  pass) res PASS ;; fail) res FAIL ;; unknown) res UNKNOWN ;; error) res ERROR; exit 1 ;;',
    '  crash) echo boom >&2; exit 1 ;; liar) res PASS; exit 1 ;; liar2) res ERROR ;;',
    '  junk) echo "result=not json" >> "$GITHUB_OUTPUT" ;;',
    'esac',
    '',
  ].join('\n');
  const script = join(root, 'engineering/.kaal/wiring/workflows/planned-check.sh');
  writeFileSync(script, stub); chmodSync(script, 0o755);
  const r = spawnSync('bash', ['-e', '-c', block], { cwd: root, encoding: 'utf8', env: { ...process.env, RUNNER_TEMP: root, GITHUB_WORKSPACE: root, GITHUB_OUTPUT: join(root, 'out'), GITHUB_STEP_SUMMARY: join(root, 'sum'), GITHUB_SHA_HEAD: 'h' } });
  let result: any; try { result = JSON.parse(readFileSync(join(root, 'out'), 'utf8').split('\n').find((l) => l.startsWith('result='))!.slice(7)); } catch { /* no result */ }
  let summary = ''; try { summary = readFileSync(join(root, 'sum'), 'utf8'); } catch { /* no summary */ }
  return { status: r.status, result, summary, out: r.stderr + r.stdout };
};

test('GAP2: the aggregate is a marked block of the workflow', () => {
  assert.ok(block.length > 0, 'kaal-releases.yml holds # aggregate-begin and # aggregate-end');
});

test('GAP2: PASS, FAIL and UNKNOWN packages report and never fail the row; the worst of them is the outcome', () => {
  const ok = run(['pass', 'pass']); assert.equal(ok.status, 0, ok.out); assert.equal(ok.result.outcome, 'PASS');
  const fail = run(['pass', 'fail', 'unknown']); assert.equal(fail.status, 0, fail.out); assert.equal(fail.result.outcome, 'FAIL');
  const unk = run(['pass', 'unknown']); assert.equal(unk.status, 0, unk.out); assert.equal(unk.result.outcome, 'UNKNOWN');
});

test('GAP2: a script that fails with no result, or with a result that is not PASS-consistent, is ERROR and fails the row', () => {
  for (const bad of ['error', 'crash', 'liar', 'liar2', 'junk']) {
    const r = run(['pass', bad]);
    assert.notEqual(r.status, 0, bad + ' fails the row\n' + r.out);
    assert.equal(r.result?.outcome, 'ERROR', bad + ' is ERROR, never PASS');
    assert.ok(r.result.packages.some((p: any) => p.row.includes(bad) && p.outcome === 'ERROR'), bad + ': the package is named with ERROR');
  }
});

test('GAP2: the summary and the JSON say the same single outcome', () => {
  for (const names of [['pass', 'fail'], ['pass', 'crash'], ['unknown']]) {
    const r = run(names);
    assert.ok(r.summary.includes('### planned releases releases: ' + r.result.outcome), names.join(',') + ': the summary heading names the JSON outcome');
    for (const p of r.result.packages) assert.ok(r.summary.includes(p.row), 'the summary lists ' + p.row);
  }
});
