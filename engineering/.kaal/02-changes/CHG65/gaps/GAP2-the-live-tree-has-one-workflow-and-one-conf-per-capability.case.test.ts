/*---
id: TC698
guid: 823acf31-3390-47ff-9945-4a3f37e70d7b
verifies: [7b8351a3-20d6-4d00-ae97-dc41a61f5ea3]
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

const pkg = (n: string) => ({ ['packages/' + n + '/package.json']: JSON.stringify({ name: '@kaihacksai/' + n }) });
const base = (extra: Record<string, string>) => ({ ...pkg('kaal-alpha'), ...pkg('kaal-beta'), '.github/.kaal/config/alpha.conf': '# alpha\n', ...extra });
const find = (result: any, capability: string, rule: string) => (result?.findings ?? []).filter((f: any) => f.capability === capability && f.rule === rule);

test('a capability package with no wired workflow is a FAIL finding naming it, and a source-only copy does not count', () => {
  const d = root(base({ '.github/workflows/kaal-alpha.yml': wf('KAAL alpha'), 'engineering/13-source/github/workflows/kaal-beta.yml': wf('KAAL beta') }));
  const { result, code } = judge(d);
  assert.ok(result, 'the judge printed a result');
  assert.equal(find(result, 'kaal-beta', 'workflow-missing')[0]?.verdict, 'FAIL');
  assert.equal(find(result, 'kaal-alpha', 'workflow-missing').length, 0, 'the capability that has one is not reported');
  assert.equal(code, 1);
});

test('a capability with no conf in the live config folder is a FAIL finding naming it', () => {
  const d = root(base({ '.github/workflows/kaal-alpha.yml': wf('KAAL alpha'), '.github/workflows/kaal-beta.yml': wf('KAAL beta') }));
  const { result } = judge(d);
  assert.ok(result, 'the judge printed a result');
  assert.equal(find(result, 'kaal-beta', 'conf-missing')[0]?.verdict, 'FAIL');
  assert.equal(find(result, 'kaal-alpha', 'conf-missing').length, 0);
});

test('a second workflow for one capability is a FAIL finding', () => {
  const d = root(base({ '.github/workflows/kaal-alpha.yml': wf('KAAL alpha'), '.github/workflows/kaal-alpha-extra.yml': wf('KAAL alpha extra'), '.github/workflows/kaal-beta.yml': wf('KAAL beta') }));
  const { result } = judge(d);
  assert.ok(result, 'the judge printed a result');
  assert.equal(find(result, 'kaal-alpha', 'workflow-second')[0]?.verdict, 'FAIL');
});

test('a workflow that belongs to no capability is UNKNOWN and named, never PASS and never FAIL', () => {
  const d = root(base({ '.github/workflows/kaal-alpha.yml': wf('KAAL alpha'), '.github/workflows/kaal-beta.yml': wf('KAAL beta'), '.github/workflows/kaal-publishing.yml': wf('KAAL publishing') }));
  const { result } = judge(d);
  assert.ok(result, 'the judge printed a result');
  const stray = (result.findings as any[]).find((f) => f.workflow === 'kaal-publishing.yml' && f.rule === 'workflow-unaccounted');
  assert.equal(stray?.verdict, 'UNKNOWN');
});
