/*---
id: TC724
guid: 6ecd2a5d-a633-4699-9855-ded226480611
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Standing Test Case of the workflow standard (STD1), from engineering/CHG65: it stays after the Change. It holds the behaviour of the judge, which runs on a small repository root built in a temporary folder (the environment is faked, the judge is real).

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');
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

{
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
}

{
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

test('an Engineering-owned supporting workflow of a capability is not a second workflow, and an unowned one is', () => {
  const files = { '.github/workflows/kaal-alpha.yml': wf('KAAL alpha'), '.github/workflows/kaal-beta.yml': wf('KAAL beta'), '.github/workflows/kaal-alpha-extra.yml': wf('KAAL alpha extra') };
  const owned = judge(root(base({ ...files, 'engineering/.kaal/config/engineering.conf': 'workflows = kaal-alpha-extra.yml\n' })));
  assert.ok(owned.result, 'the judge printed a result');
  assert.equal(find(owned.result, 'kaal-alpha', 'workflow-second').length, 0, 'listed as Engineering-owned');
  const unowned = judge(root(base({ ...files, 'engineering/.kaal/config/engineering.conf': 'workflows =\n' })));
  assert.equal(find(unowned.result, 'kaal-alpha', 'workflow-second')[0]?.verdict, 'FAIL');
});
}

{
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
}

{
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
}

{
// One conforming workflow of the capability alpha. The text is what the judge reads (a static check of the live workflow); nothing here runs.
const good = [
  'name: KAAL alpha',
  'on: pull_request',
  '# decision {changed: , files: , rows: }   result {outcome: , counts: , failed: , artifact: }   PASS FAIL UNKNOWN ERROR',
  'jobs:',
  '  identify-alpha-impact:\n    name: identify alpha impact\n    steps:\n      - run: |\n          echo "decision=$decision" >> "$GITHUB_OUTPUT"\n          echo "$decision" | jq . >> "$GITHUB_STEP_SUMMARY"',
  '  open-alpha-releases:\n    name: open alpha releases',
  '  open-alpha-changes:\n    name: open alpha changes',
  '  prepare-alpha:\n    name: prepare alpha',
  '  verify-alpha-proto:\n    name: verify alpha (proto)\n    if: ${{ vars.KAAL_ALPHA_LANES }}',
  '  verify-alpha-latest:\n    name: verify alpha (latest)\n    if: ${{ vars.KAAL_ALPHA_LANES }}',
  '  verify-alpha-standard:\n    name: verify alpha standard\n    steps:\n      - run: |\n          node --test packages/kaal-alpha/*.test.ts && rc=0 || rc=$?\n          [ "$rc" -eq 0 ] || outcome=FAIL\n          echo "result=$result" >> "$GITHUB_OUTPUT"\n          echo "$result" | jq -r \'.outcome\' >> "$GITHUB_STEP_SUMMARY"\n          npm run test:source',
  '  verify-alpha:\n    name: verify alpha\n    if: always()\n    needs: [verify-alpha-proto, verify-alpha-latest]\n    # binding: ${{ vars.KAAL_ALPHA_BINDING }}',
  '  planned-alpha-changes:\n    name: planned alpha changes\n    steps:\n      - run: npm run test:changes',
  '  planned-alpha-releases:\n    name: planned alpha releases\n    steps:\n      - run: npm run test:releases',
  '',
].join('\n');
const tree = (wfText: string, extra: Record<string, string> = {}) => ({
  'packages/kaal-alpha/package.json': JSON.stringify({ name: '@kaihacksai/kaal-alpha' }),
  '.github/.kaal/config/alpha.conf': '# alpha\n',
  'engineering/.kaal/config/engineering.conf': 'workflows =\n',
  '.github/workflows/kaal-alpha.yml': wfText,
  ...extra,
});
const breakItem: Record<number, (w: string) => string> = {
  1: (w) => w + '  x:\n    name: verify ${{ matrix.os }}\n',
  2: (w) => w.replaceAll('decision=', 'decide='),
  3: (w) => w.replace('counts: ,', 'cnt: ,'),
  4: (w) => w.replace('echo "$result" | jq -r \'.outcome\' >> "$GITHUB_STEP_SUMMARY"', 'echo "written separately" >> "$GITHUB_STEP_SUMMARY"'),
  5: (w) => w + '      continue-on-error: true\n',
  6: (w) => w + '# counts: null\n',
  7: (w) => w.replace(' && rc=0 || rc=$?', ''),
  8: (w) => w.replace('npm run test:releases', 'npm run test'),
  9: (w) => w.replace('open alpha changes', 'open alpha stuff'),
  10: (w) => w.replace('name: KAAL alpha', 'name: alpha workflow'),
  11: (w) => w.replaceAll('KAAL_ALPHA_LANES', 'SOMETHING_ELSE'),
  12: (w) => w + '      - run: node packages/kaal-tests/skills/kaal-tests/scripts/kaal-tests.mjs\n',
};
const verdicts = (result: any) => Object.fromEntries((result?.items ?? []).map((i: any) => [i.item, i.verdict]));

test('the conforming workflow passes every item, and the whole', () => {
  const { result, code } = judge(root(tree(good)));
  assert.ok(result, 'the judge printed a result');
  const v = verdicts(result);
  for (let n = 1; n <= 13; n++) assert.equal(v[n], 'PASS', 'item ' + n);
  assert.equal(result.outcome, 'PASS');
  assert.equal(code, 0);
});

for (let n = 1; n <= 12; n++) {
  test('item ' + n + ': a workflow broken in this item alone is FAIL for this item and the others still pass', () => {
    const broken = breakItem[n](good);
    assert.notEqual(broken, good, 'the mutation changed the workflow');
    const { result, code } = judge(root(tree(broken)));
    assert.ok(result, 'the judge printed a result');
    const v = verdicts(result);
    assert.equal(v[n], 'FAIL', 'item ' + n);
    for (let m = 1; m <= 13; m++) if (m !== n) assert.equal(v[m], 'PASS', 'item ' + m + ' stays PASS');
    assert.equal(code, 1);
    assert.ok((result.findings as any[]).some((f) => f.item === n && f.workflow === 'kaal-alpha.yml'), 'the finding names the item and the file');
  });
}

test('item 13: an unowned workflow is FAIL for this item alone', () => {
  const { result, code } = judge(root(tree(good, { '.github/workflows/stray.yml': 'name: GitHub stray\non: push\njobs: {}\n' })));
  assert.ok(result, 'the judge printed a result');
  const v = verdicts(result);
  assert.equal(v[13], 'FAIL');
  for (let m = 1; m <= 12; m++) assert.equal(v[m], 'PASS', 'item ' + m + ' stays PASS');
  assert.equal(code, 1);
});
}
