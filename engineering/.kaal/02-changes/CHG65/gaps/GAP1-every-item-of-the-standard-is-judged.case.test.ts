/*---
id: TC697
guid: 1e80e75f-197d-4ba2-81d4-14fb7b37f177
verifies: [7414b6a4-db8e-4117-a5c2-3154b70de81c]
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

const numbered = readFileSync(standardMd, 'utf8').split('\n').filter((l) => /^\d+\. \*\*/.test(l)).map((l) => Number(l.split('.')[0]));

test('the judge prints a verdict for every numbered item of the standard it reads, and none is missing', () => {
  const { result } = judge(root({ '.github/workflows/kaal-alpha.yml': wf('KAAL alpha') }));
  assert.ok(result, 'the judge printed a result');
  assert.ok(numbered.length >= 12, 'the standard has its items');
  assert.deepEqual(result.items.map((i: any) => i.item), numbered, 'one entry per item, in order');
  for (const i of result.items) assert.ok(['PASS', 'FAIL', 'UNKNOWN'].includes(i.verdict), 'item ' + i.item + ' has a verdict');
});

test('an item the standard has and the judge has no check for is UNKNOWN, never PASS and never absent', () => {
  const d = root({ '.github/workflows/kaal-alpha.yml': wf('KAAL alpha') });
  const p = join(d, 'engineering/13-source/github/workflows/standard.md');
  writeFileSync(p, readFileSync(p, 'utf8') + '\n99. **A rule added later.** Nothing checks it yet.\n');
  const { result, code } = judge(d);
  assert.ok(result, 'the judge printed a result');
  const added = result.items.find((i: any) => i.item === 99);
  assert.ok(added, 'the new item is listed');
  assert.equal(added.verdict, 'UNKNOWN');
  assert.notEqual(code, 0, 'an unjudged item is never a pass of the whole');
});
