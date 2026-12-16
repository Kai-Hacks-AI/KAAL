/*---
id: TC737
guid: 31e6db8c-5abc-437f-b2eb-30ba2cc61e13
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Engineering Case (Target Testing) of the dependency review summary. It stays when CHG39 is gone. It runs the summary step of `github-dependency-review.yml` with the response the action really returned (the object seen in the log of the first real run) and with the shapes around it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const source = readFileSync(new URL('./github-dependency-review.yml', import.meta.url), 'utf8');
const step = source.split('- name: Summarise each aspect')[1] ?? '';
const script = step.split("node -e '")[1]?.split(/\n\s*'\s*(?:\n|$)/)[0] ?? '';

const clear = { CHANGES: '[{"name":"left-pad","version":"1.3.0"}]', VULNERABLE: '[]', INVALID_LICENSE: '{"unlicensed":[],"unresolved":[],"forbidden":[]}', DENIED: '[]' };
const run = (env: Record<string, string>) => {
  const out = join(mkdtempSync(join(tmpdir(), 'chg39-')), 'summary.md');
  writeFileSync(out, '');
  const r = spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', env: { ...process.env, SEVERITY: 'high', ALLOW: 'MIT', DENY: '', OPENSSF: '3', ...clear, ...env, GITHUB_STEP_SUMMARY: out } });
  return { status: r.status, summary: readFileSync(out, 'utf8'), stderr: r.stderr };
};
const licences = (s: string) => s.split('\n').find((l) => l.startsWith('| Licenses |')) ?? '';

test('the script of the step is found', () => {
  assert.ok(script.includes('INVALID_LICENSE'), 'the summary step script is extracted');
});
test('the object the action really returns, all empty, is a licence PASS and the job succeeds', () => {
  const r = run({});
  assert.equal(r.status, 0, r.stderr);
  assert.ok(licences(r.summary).includes('PASS'), licences(r.summary));
});
for (const k of ['unlicensed', 'unresolved', 'forbidden']) {
  test('a change in ' + k + ' is a licence FAIL with its count, and the summary still renders', () => {
    const o: Record<string, unknown[]> = { unlicensed: [], unresolved: [], forbidden: [] };
    o[k] = [{ name: 'x', version: '1', license: 'GPL-3.0' }];
    const r = run({ INVALID_LICENSE: JSON.stringify(o) });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(licences(r.summary).includes('FAIL: 1 change(s)'), licences(r.summary));
  });
}
test('a response that is missing or not of the shape is no result: the job fails', () => {
  for (const bad of ['', 'not json', '{"unlicensed":[]}', '{"unlicensed":[],"unresolved":[],"forbidden":"x"}', '"x"', 'null']) {
    const r = run({ INVALID_LICENSE: bad });
    assert.equal(r.status, 1, 'INVALID_LICENSE=' + bad);
    assert.ok(r.stderr.includes('Licenses'), r.stderr);
  }
});
test('the other aspects keep their verdicts', () => {
  const r = run({ VULNERABLE: '[{"name":"y"}]', DENIED: '[]' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.summary.includes('| Vulnerabilities | FAIL: 1 change(s)'), r.summary);
  assert.ok(r.summary.includes('| Packages | PASS'), r.summary);
  assert.equal(run({ VULNERABLE: '' }).status, 1);
});

test('a failing review step fails the job: a licence FAIL is never a green check', () => {
  const review = source.split('- name: Review the dependency changes')[1]?.split('- name: Summarise each aspect')[0] ?? '';
  assert.ok(review.includes('actions/dependency-review-action@'), 'the review step is the action');
  assert.ok(!/continue-on-error/.test(source), 'no step may continue on error');
  assert.ok(/license-check:\s*true/.test(review), 'the licence check is on');
  const summary = step.split('run: |')[0];
  assert.ok(/if:\s*always\(\)/.test(summary), 'the summary runs after a failed review step and cannot turn the job green');
});
