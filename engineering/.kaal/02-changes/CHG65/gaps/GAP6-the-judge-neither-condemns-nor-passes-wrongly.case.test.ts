/*---
id: TC726
guid: 3e218203-b3c6-4001-a888-d4bd6cf3b6ea
verifies: [a874a5c1-5efd-4b2b-97ae-5c3e32a68643]
---*/
// Change Test Case of CHG65: it dies with the Change (the same tests stand on in TC724). The real judge runs on a conforming workflow and on isolated variations of it: a false FAIL and a false PASS are both defects of the judge.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
