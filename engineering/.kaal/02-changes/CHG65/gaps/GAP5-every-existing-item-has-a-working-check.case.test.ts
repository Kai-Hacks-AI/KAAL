/*---
id: TC723
guid: e79a4f6f-55e7-42da-91d4-198a083330fd
verifies: [77d37605-2767-4d91-b3f1-9c9a7fbd558b]
---*/
// Change Test Case of CHG65: it dies with the Change. The real judge runs on a conforming workflow and on that workflow broken in one item at a time.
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
  '  verify-alpha:\n    name: verify alpha\n    if: always()\n    needs: [verify-alpha-proto, verify-alpha-latest]\n    env:\n      BINDING: ${{ vars.KAAL_ALPHA_BINDING }}\n      LANE_PROTO: ${{ needs.verify-alpha-proto.result }}\n      LANE_LATEST: ${{ needs.verify-alpha-latest.result }}\n    steps:\n      - run: |\n          fail=0; unk=0; n=0\n          for lane in ${BINDING//,/ }; do\n            n=1\n            case "$lane" in proto) r="$LANE_PROTO" ;; latest) r="$LANE_LATEST" ;; *) r="" ;; esac\n            case "$r" in success) ;; failure|cancelled) fail=1 ;; *) unk=1 ;; esac\n          done\n          if [ "$fail" = 1 ]; then outcome=FAIL; elif [ "$unk" = 1 ] || [ "$n" = 0 ]; then outcome=UNKNOWN; else outcome=PASS; fi\n          echo "outcome=$outcome"',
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
