/*---
id: TC724
guid: 6ecd2a5d-a633-4699-9855-ded226480611
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Standing Test Case of the workflow standard (STD1), from engineering/CHG65: it stays after the Change. It holds the behaviour of the judge, which runs on a small repository root built in a temporary folder (the environment is faked, the judge is real), including the isolated cases that a false FAIL and a false PASS are both defects of the judge.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
  'jobs:',
  '  identify-alpha-impact:\n    name: identify alpha impact\n    steps:\n      - run: |\n          decision=$(jq -nc \'{changed: true, files: [], rows: []}\')\n          echo "decision=$decision" >> "$GITHUB_OUTPUT"\n          echo "$decision" | jq . >> "$GITHUB_STEP_SUMMARY"',
  '  open-alpha-releases:\n    name: open alpha releases',
  '  open-alpha-changes:\n    name: open alpha changes',
  '  prepare-alpha:\n    name: prepare alpha',
  '  verify-alpha-proto:\n    name: verify alpha (proto)\n    if: ${{ vars.KAAL_ALPHA_LANES }}',
  '  verify-alpha-latest:\n    name: verify alpha (latest)\n    if: ${{ vars.KAAL_ALPHA_LANES }}',
  '  verify-alpha-standard:\n    name: verify alpha standard\n    steps:\n      - run: |\n          node --test packages/kaal-alpha/*.test.ts && rc=0 || rc=$?\n          outcome=PASS\n          [ "$rc" -eq 0 ] || outcome=FAIL\n          case "$outcome" in PASS|FAIL|UNKNOWN|ERROR) ;; *) outcome=ERROR ;; esac\n          result=$(jq -nc --arg outcome "$outcome" \'{outcome: $outcome, counts: {}, failed: [], artifact: ""}\')\n          echo "result=$result" >> "$GITHUB_OUTPUT"\n          echo "$result" | jq -r \'.outcome\' >> "$GITHUB_STEP_SUMMARY"\n          npm run test:source',
  '  verify-alpha:\n    name: verify alpha\n    if: always()\n    needs: [verify-alpha-proto, verify-alpha-latest]\n    env:\n      BINDING: ${{ vars.KAAL_ALPHA_BINDING }}\n    steps:\n      - run: bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}',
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
  3: (w) => w.replace('counts: {}, ', ''),
  4: (w) => w.replace('echo "$result" | jq -r \'.outcome\' >> "$GITHUB_STEP_SUMMARY"', 'echo "written separately" >> "$GITHUB_STEP_SUMMARY"'),
  5: (w) => w + '      continue-on-error: true\n',
  6: (w) => w + '      - run: echo \'{"counts": null}\'\n',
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

{
const good = [
  'name: KAAL alpha',
  'on: pull_request',
  'jobs:',
  '  identify-alpha-impact:\n    name: identify alpha impact\n    steps:\n      - run: |\n          decision=$(jq -nc \'{changed: true, files: [], rows: []}\')\n          echo "decision=$decision" >> "$GITHUB_OUTPUT"\n          echo "$decision" | jq . >> "$GITHUB_STEP_SUMMARY"',
  '  open-alpha-releases:\n    name: open alpha releases',
  '  open-alpha-changes:\n    name: open alpha changes',
  '  prepare-alpha:\n    name: prepare alpha',
  '  verify-alpha-proto:\n    name: verify alpha (proto)\n    if: ${{ vars.KAAL_ALPHA_LANES }}',
  '  verify-alpha-latest:\n    name: verify alpha (latest)\n    if: ${{ vars.KAAL_ALPHA_LANES }}',
  '  verify-alpha-standard:\n    name: verify alpha standard\n    steps:\n      - run: |\n          node --test packages/kaal-alpha/*.test.ts && rc=0 || rc=$?\n          outcome=PASS\n          [ "$rc" -eq 0 ] || outcome=FAIL\n          case "$outcome" in PASS|FAIL|UNKNOWN|ERROR) ;; *) outcome=ERROR ;; esac\n          result=$(jq -nc --arg outcome "$outcome" \'{outcome: $outcome, counts: {}, failed: [], artifact: ""}\')\n          echo "result=$result" >> "$GITHUB_OUTPUT"\n          echo "$result" | jq -r \'.outcome\' >> "$GITHUB_STEP_SUMMARY"\n          npm run test:source',
  '  verify-alpha:\n    name: verify alpha\n    if: always()\n    needs: [verify-alpha-proto, verify-alpha-latest]\n    env:\n      BINDING: ${{ vars.KAAL_ALPHA_BINDING }}\n    steps:\n      - run: bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}',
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
const verdicts = (result: any) => Object.fromEntries((result?.items ?? []).map((i: any) => [i.item, i.verdict]));
const insert = (w: string, anchor: string, line: string) => { assert.ok(w.includes(anchor), 'the anchor is in the workflow'); return w.replace(anchor, anchor + '\n' + line); };
const step = '          npm run test:source';

test('a harmless optional extraction (grep ... || true into a variable) is accepted, never a false FAIL', () => {
  const { result, code } = judge(root(tree(insert(good, step, '          files=$(echo "$changed" | grep \'^packages/kaal-alpha/\' || true)'))));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[5], 'PASS');
  assert.equal(result.outcome, 'PASS');
  assert.equal(code, 0);
});

test('a concealed failure (a runner followed by || true) is FAIL for item 5', () => {
  const { result } = judge(root(tree(insert(good, step, '          node --test packages/kaal-alpha/*.test.ts || true'))));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[5], 'FAIL');
});

test('an || true the judge cannot classify is UNKNOWN for item 5, never PASS and never FAIL', () => {
  const { result, code } = judge(root(tree(insert(good, step, '          somefn "$x" 2>&1 || true'))));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[5], 'UNKNOWN');
  assert.notEqual(result.outcome, 'PASS');
  assert.notEqual(code, 0);
});

test('item 3: result fields that are only in a comment are FAIL, the real construction is what counts', () => {
  const w = good.replace('\'{outcome: $outcome, counts: {}, failed: [], artifact: ""}\'', '\'{outcome: $outcome}\'') + '# result {outcome: , counts: , failed: , artifact: }\n';
  assert.notEqual(w, good);
  const { result } = judge(root(tree(w)));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[3], 'FAIL');
});

test('item 7: an exit code that is captured and decides nothing is FAIL', () => {
  const w = good.replace('          [ "$rc" -eq 0 ] || outcome=FAIL\n', '');
  assert.notEqual(w, good);
  const { result } = judge(root(tree(w)));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[7], 'FAIL');
});

const aggregate = (step: string) => {
  const line = good.split('\n').find((l) => l.includes('derive-verdict.sh'));
  assert.ok(line, 'the aggregate step is in the workflow');
  return good.replace(line, step);
};
const callLine = '      - run: bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}';
const wrongSteps: Record<string, string> = {
  'an aggregate that only echoes the lanes': '      - run: echo "$BINDING ${{ needs.verify-alpha-proto.result }} ${{ needs.verify-alpha-latest.result }}"',
  'an aggregate that derives its own verdict instead of calling the shared helper': '      - run: |\n          [ "${{ needs.verify-alpha-proto.result }}" = success ] && [ "${{ needs.verify-alpha-latest.result }}" = success ] && echo PASS || echo FAIL',
  'an aggregate that calls the helper without the binding': '      - run: bash .github/scripts/derive-verdict.sh proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}',
  'an aggregate that calls the helper without the result of a lane': '      - run: bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }}',
};
for (const [say, step] of Object.entries(wrongSteps)) {
  test('item 11: ' + say + ' is FAIL', () => {
    const { result } = judge(root(tree(aggregate(step))));
    assert.ok(result, 'the judge printed a result');
    assert.equal(verdicts(result)[11], 'FAIL');
  });
}

test('item 11: an aggregate that calls the shared helper with the binding and every lane result is accepted', () => {
  assert.ok(good.includes(callLine), 'the fixture calls the helper');
  const { result, code } = judge(root(tree(good)));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[11], 'PASS');
  assert.equal(result.outcome, 'PASS');
  assert.equal(code, 0);
});

const calling = (script: string) => aggregate('      - run: |\n' + script.split('\n').map((l) => '          ' + l).join('\n'));
const helperCall = 'bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}';

test('item 11: a helper whose verdict is discarded is FAIL, however it is discarded', () => {
  for (const [say, script] of Object.entries({
    '|| true after the call': helperCall + ' || true',
    '|| echo after the call': helperCall + ' || echo ignored',
    'the call as a condition that lets the job go on': 'if ' + helperCall + '; then echo ok; fi',
    'the call negated': '! ' + helperCall,
    'errexit switched off before the call': 'set +e\n' + helperCall,
  })) {
    const { result } = judge(root(tree(calling(script))));
    assert.ok(result, 'the judge printed a result');
    assert.equal(verdicts(result)[11], 'FAIL', say);
  }
});

test('item 11: a helper whose result is captured or piped cannot be shown to decide the job, so item 11 is UNKNOWN, never PASS', () => {
  for (const [say, script] of Object.entries({
    'the verdict captured into a variable': 'v=$(' + helperCall + ')\necho "$v"',
    'the call piped to another command': helperCall + ' | tee verdict.txt',
  })) {
    const { result, code } = judge(root(tree(calling(script))));
    assert.ok(result, 'the judge printed a result');
    assert.equal(verdicts(result)[11], 'UNKNOWN', say);
    assert.notEqual(result.outcome, 'PASS', say);
    assert.notEqual(code, 0, say);
  }
});

test('item 11: a plain call of the helper decides the job (the step fails on its non-zero exit), also with commands after it', () => {
  for (const script of [helperCall, helperCall + '\necho done']) {
    const { result } = judge(root(tree(calling(script))));
    assert.ok(result, 'the judge printed a result');
    assert.equal(verdicts(result)[11], 'PASS');
  }
});

test('the judge only reads: no step of the judged workflow is executed, and nothing under the root changes', () => {
  const d = root(tree(aggregate('      - run: touch "$GITHUB_WORKSPACE/executed" ; touch executed ; touch /tmp/chg65-executed-marker\n      - run: bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}')));
  rmSync('/tmp/chg65-executed-marker', { force: true });
  const files = () => spawnSync('bash', ['-c', 'cd "$1" && find . -type f -exec sha1sum {} + | sort', '_', d], { encoding: 'utf8' }).stdout;
  const before = files();
  assert.ok(judge(d).result, 'the judge printed a result');
  assert.equal(files(), before, 'nothing under the root changed');
  assert.equal(existsSync('/tmp/chg65-executed-marker'), false, 'a step of the judged workflow was run');
  assert.equal(existsSync(join(process.cwd(), 'executed')), false, 'a step of the judged workflow was run here');
});

test('item 13: an unowned second workflow of a capability makes item 13 FAIL, never PASS', () => {
  const second = 'name: KAAL alpha extra\non: push\njobs: {}\n';
  const { result, code } = judge(root(tree(good, { '.github/workflows/kaal-alpha-extra.yml': second })));
  assert.ok(result, 'the judge printed a result');
  assert.equal((result.findings as any[]).find((f) => f.workflow === 'kaal-alpha-extra.yml' && f.rule === 'workflow-second')?.verdict, 'FAIL');
  assert.equal(verdicts(result)[13], 'FAIL');
  assert.equal(code, 1);
});

test('item 13: the same second workflow listed as Engineering-owned is accepted', () => {
  const second = 'name: KAAL alpha extra\non: push\njobs: {}\n';
  const { result } = judge(root(tree(good, { '.github/workflows/kaal-alpha-extra.yml': second, 'engineering/.kaal/config/engineering.conf': 'workflows = kaal-alpha-extra.yml\n' })));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[13], 'PASS');
  assert.equal(result.outcome, 'PASS');
});

test('a failure reporter that still exits non-zero after || true conceals nothing and is accepted', () => {
  const { result, code } = judge(root(tree(insert(good, step, '          fail() { bash report.sh --stated "$1" || true; echo "::error::$1"; exit 1; }'))));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[5], 'PASS');
  assert.equal(result.outcome, 'PASS');
  assert.equal(code, 0);
});
}

{
const good = [
  'name: KAAL alpha',
  'on: pull_request',
  'jobs:',
  '  identify-alpha-impact:\n    name: identify alpha impact\n    steps:\n      - run: |\n          decision=$(jq -nc \'{changed: true, files: [], rows: []}\')\n          echo "decision=$decision" >> "$GITHUB_OUTPUT"\n          echo "$decision" | jq . >> "$GITHUB_STEP_SUMMARY"',
  '  open-alpha-releases:\n    name: open alpha releases',
  '  open-alpha-changes:\n    name: open alpha changes',
  '  prepare-alpha:\n    name: prepare alpha',
  '  verify-alpha-proto:\n    name: verify alpha (proto)\n    if: ${{ vars.KAAL_ALPHA_LANES }}',
  '  verify-alpha-latest:\n    name: verify alpha (latest)\n    if: ${{ vars.KAAL_ALPHA_LANES }}',
  '  verify-alpha-standard:\n    name: verify alpha standard\n    steps:\n      - run: |\n          node --test packages/kaal-alpha/*.test.ts && rc=0 || rc=$?\n          outcome=PASS\n          [ "$rc" -eq 0 ] || outcome=FAIL\n          case "$outcome" in PASS|FAIL|UNKNOWN|ERROR) ;; *) outcome=ERROR ;; esac\n          result=$(jq -nc --arg outcome "$outcome" \'{outcome: $outcome, counts: {}, failed: [], artifact: ""}\')\n          echo "result=$result" >> "$GITHUB_OUTPUT"\n          echo "$result" | jq -r \'.outcome\' >> "$GITHUB_STEP_SUMMARY"\n          npm run test:source',
  '  verify-alpha:\n    name: verify alpha\n    if: always()\n    needs: [verify-alpha-proto, verify-alpha-latest]\n    env:\n      BINDING: ${{ vars.KAAL_ALPHA_BINDING }}\n    steps:\n      - run: bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}',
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
const verdicts = (result: any) => Object.fromEntries((result?.items ?? []).map((i: any) => [i.item, i.verdict]));
const insert = (w: string, anchor: string, line: string) => { assert.ok(w.includes(anchor), 'the anchor is in the workflow'); return w.replace(anchor, anchor + '\n' + line); };
const step = '          npm run test:source';

test('a harmless optional extraction (grep ... || true into a variable) is accepted, never a false FAIL', () => {
  const { result, code } = judge(root(tree(insert(good, step, '          files=$(echo "$changed" | grep \'^packages/kaal-alpha/\' || true)'))));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[5], 'PASS');
  assert.equal(result.outcome, 'PASS');
  assert.equal(code, 0);
});

test('a concealed failure (a runner followed by || true) is FAIL for item 5', () => {
  const { result } = judge(root(tree(insert(good, step, '          node --test packages/kaal-alpha/*.test.ts || true'))));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[5], 'FAIL');
});

test('an || true the judge cannot classify is UNKNOWN for item 5, never PASS and never FAIL', () => {
  const { result, code } = judge(root(tree(insert(good, step, '          somefn "$x" 2>&1 || true'))));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[5], 'UNKNOWN');
  assert.notEqual(result.outcome, 'PASS');
  assert.notEqual(code, 0);
});

test('item 3: result fields that are only in a comment are FAIL, the real construction is what counts', () => {
  const w = good.replace('\'{outcome: $outcome, counts: {}, failed: [], artifact: ""}\'', '\'{outcome: $outcome}\'') + '# result {outcome: , counts: , failed: , artifact: }\n';
  assert.notEqual(w, good);
  const { result } = judge(root(tree(w)));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[3], 'FAIL');
});

test('item 7: an exit code that is captured and decides nothing is FAIL', () => {
  const w = good.replace('          [ "$rc" -eq 0 ] || outcome=FAIL\n', '');
  assert.notEqual(w, good);
  const { result } = judge(root(tree(w)));
  assert.ok(result, 'the judge printed a result');
  assert.equal(verdicts(result)[7], 'FAIL');
});

const aggregate = (step: string) => {
  const line = good.split('\n').find((l) => l.includes('derive-verdict.sh'));
  assert.ok(line, 'the aggregate step is in the workflow');
  return good.replace(line, step);
};

const callRun = '      - run: bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}';
const withShell = (shell: string, trailing = '') => aggregate('      - shell: ' + shell + '\n        run: |\n          bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}' + (trailing ? '\n          ' + trailing : ''));
const item11 = (w: string) => judge(root(tree(w))).result?.items.find((i: any) => i.item === 11)?.verdict;

test('propagation (item 11): the default shell and bash/sh established by the runner are PASS, also with the helper last in a block', () => {
  assert.equal(item11(good), 'PASS');
  assert.equal(item11(withShell('bash')), 'PASS');
  assert.equal(item11(withShell('sh')), 'PASS');
});

test('propagation (item 11): a custom shell that does not stop on error, with a command after the failing helper, is FAIL (the status is masked)', () => {
  assert.equal(item11(withShell('bash {0}', 'echo done')), 'FAIL');
});

test('propagation (item 11): a custom shell without errexit and nothing proven is UNKNOWN, never PASS', () => {
  assert.equal(item11(withShell('bash {0}')), 'UNKNOWN');
  assert.equal(item11(withShell('pwsh')), 'UNKNOWN');
});

test('propagation (item 11): a custom shell that stops on error (-e or -o errexit) is PASS even with a command after the helper', () => {
  assert.equal(item11(withShell('bash -e {0}', 'echo done')), 'PASS');
  assert.equal(item11(withShell('bash -eo pipefail {0}', 'echo done')), 'PASS');
  assert.equal(item11(withShell('bash -o errexit {0}', 'echo done')), 'PASS');
});

test('propagation (item 11): the shell is read from the job and the workflow defaults too, and a step shell wins over them', () => {
  const job = aggregate(callRun).replace('    needs: [verify-alpha-proto, verify-alpha-latest]', '    needs: [verify-alpha-proto, verify-alpha-latest]\n    defaults:\n      run:\n        shell: bash {0}');
  assert.equal(item11(job), 'UNKNOWN');
  const wfl = aggregate(callRun).replace('jobs:', 'defaults:\n  run:\n    shell: pwsh\njobs:');
  assert.equal(item11(wfl), 'UNKNOWN');
  const overridden = job.replace('      - run: bash .github/scripts/derive-verdict.sh', '      - shell: bash\n        run: bash .github/scripts/derive-verdict.sh');
  assert.equal(item11(overridden), 'PASS');
});

test('propagation (item 11): continue-on-error on the step that calls the helper discards its verdict, FAIL', () => {
  assert.equal(item11(aggregate('      - continue-on-error: true\n        run: bash .github/scripts/derive-verdict.sh --binding "$BINDING" proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}')), 'FAIL');
});

}
