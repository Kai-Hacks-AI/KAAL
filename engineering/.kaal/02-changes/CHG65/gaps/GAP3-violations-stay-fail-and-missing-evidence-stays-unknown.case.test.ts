/*---
id: TC699
guid: 2ed5e1c8-556b-45e4-ad03-649e3e3c323f
verifies: [91253116-01ad-4ecc-8bb9-2d0a301e6693]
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

const pkg = { 'packages/kaal-alpha/package.json': JSON.stringify({ name: '@kaihacksai/kaal-alpha' }), '.github/.kaal/config/alpha.conf': '# alpha\n' };

test('a wired workflow that breaks an item is a FAIL finding naming the item and the file, exit 1, with no tolerance', () => {
  // item 2: an identify decision output is missing from this workflow.
  const d = root({ ...pkg, '.github/workflows/kaal-alpha.yml': wf('KAAL alpha') });
  const { result, code } = judge(d);
  assert.ok(result, 'the judge printed a result');
  assert.equal(code, 1);
  assert.equal(result.outcome, 'FAIL');
  const f = (result.findings as any[]).find((x) => x.workflow === 'kaal-alpha.yml' && x.item === 2);
  assert.equal(f?.verdict, 'FAIL');
  assert.equal(result.items.find((i: any) => i.item === 2).verdict, 'FAIL');
});

test('a root the judge cannot read (no workflows folder, or no standard) is UNKNOWN, exit 2, never PASS', () => {
  const noWorkflows = judge(root({ ...pkg }));
  assert.equal(noWorkflows.code, 2);
  assert.equal(noWorkflows.result?.outcome, 'UNKNOWN');
  const noStandard = judge(root({ ...pkg, '.github/workflows/kaal-alpha.yml': wf('KAAL alpha') }, false));
  assert.equal(noStandard.code, 2);
  assert.equal(noStandard.result?.outcome, 'UNKNOWN');
});

test('a wired workflow that differs from its source copy is a FAIL finding, and an identical one is not', () => {
  const wired = wf('KAAL alpha');
  const same = judge(root({ ...pkg, '.github/workflows/kaal-alpha.yml': wired, 'engineering/13-source/github/workflows/kaal-alpha.yml': wired }));
  assert.equal((same.result?.findings ?? []).filter((f: any) => f.rule === 'workflow-drift').length, 0);
  const drift = judge(root({ ...pkg, '.github/workflows/kaal-alpha.yml': wired, 'engineering/13-source/github/workflows/kaal-alpha.yml': wired + '# edited at the source\n' }));
  const f = (drift.result?.findings ?? []).find((x: any) => x.workflow === 'kaal-alpha.yml' && x.rule === 'workflow-drift');
  assert.equal(f?.verdict, 'FAIL');
});

test('the judge changes no file of the root it reads', () => {
  const d = root({ ...pkg, '.github/workflows/kaal-alpha.yml': wf('KAAL alpha') });
  const before = spawnSync('bash', ['-c', 'cd "$1" && find . -type f -exec sha1sum {} + | sort', '_', d], { encoding: 'utf8' }).stdout;
  assert.ok(judge(d).result, 'the judge printed a result');
  const after = spawnSync('bash', ['-c', 'cd "$1" && find . -type f -exec sha1sum {} + | sort', '_', d], { encoding: 'utf8' }).stdout;
  assert.ok(before.length > 0);
  assert.equal(after, before);
});
