/*---
id: TC700
guid: 2d2ddeae-329a-49fe-b96a-073a0f8e9cfb
verifies: [fdb631a9-9764-4ca8-aa7e-1828c6dd5056]
---*/
// Change Test Case of CHG65: it dies with the Change. The real judge runs on a small root built here.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const script = join(repo, 'engineering/13-source/github/scripts/judge-workflows.sh');
const standardMd = join(repo, 'engineering/13-source/github/workflows/standard.md');
// A small repository root in a temporary folder (the environment is faked, the judge is real): the real standard, and the files the case names.
const root = (files: Record<string, string>, withStandard = true) => {
  const d = mkdtempSync(join(tmpdir(), 'chg65-'));
  mkdirSync(join(d, 'engineering/13-source/github/workflows'), { recursive: true });
  if (withStandard) copyFileSync(standardMd, join(d, 'engineering/13-source/github/workflows/standard.md'));
  for (const [p, c] of Object.entries(files)) { mkdirSync(join(d, p, '..'), { recursive: true }); writeFileSync(join(d, p), c); }
  return d;
};
const judge = (d: string) => {
  const r = spawnSync('bash', [script, d], { encoding: 'utf8' });
  let result: any = null; try { result = JSON.parse(r.stdout); } catch { /* RED: no judge, no result */ }
  return { code: r.status, result };
};
const wf = (name: string) => 'name: ' + name + '\non: pull_request\njobs: {}\n';

const pkg = { 'packages/kaal-alpha/package.json': JSON.stringify({ name: '@kaihacksai/kaal-alpha' }), '.github/.kaal/config/alpha.conf': '# alpha\n', '.github/workflows/kaal-alpha.yml': wf('KAAL alpha') };
const conf = 'engineering/.kaal/config/engineering.conf';
const own = (result: any, file: string) => (result?.findings ?? []).find((f: any) => f.workflow === file && f.rule === 'workflow-owner');

test('a workflow that belongs to no capability and is not listed as Engineering-owned is FAIL, named', () => {
  const { result, code } = judge(root({ ...pkg, '.github/workflows/stray.yml': wf('GitHub stray'), [conf]: 'workflows = kaal-publishing.yml\n' }));
  assert.ok(result, 'the judge printed a result');
  assert.equal(own(result, 'stray.yml')?.verdict, 'FAIL');
  assert.equal(code, 1);
});

test('a workflow the Engineering list names is owned by Engineering, and the capability rule does not count it', () => {
  const { result } = judge(root({ ...pkg, '.github/workflows/kaal-publishing.yml': wf('KAAL publishing'), [conf]: 'workflows = kaal-publishing.yml\n' }));
  assert.ok(result, 'the judge printed a result');
  assert.equal(own(result, 'kaal-publishing.yml')?.verdict, 'PASS');
  assert.equal((result.findings as any[]).filter((f) => f.rule === 'workflow-second').length, 0);
});

test('ownership evidence that cannot be read is UNKNOWN, never PASS and never FAIL', () => {
  const { result, code } = judge(root({ ...pkg, '.github/workflows/stray.yml': wf('GitHub stray') }));
  assert.ok(result, 'the judge printed a result');
  assert.equal(own(result, 'stray.yml')?.verdict, 'UNKNOWN');
  assert.notEqual(code, 0);
});
