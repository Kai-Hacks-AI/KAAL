/*---
id: TC788
guid: 832203a0-4775-45bf-af0d-43dbb4fb6281
verifies: [1ca43345-9648-48bf-832f-a413b1a3eef8]
---*/
// Change Test Case of CHG78: it dies with the Change. The real judge runs on a small repository root built in a temporary folder (the environment is faked, the judge is real).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const script = process.env.KAAL_JUDGE_UNDER_TEST ?? join(repo, 'engineering/13-source/github/scripts/judge-workflows.sh');
const standardMd = join(repo, 'engineering/13-source/github/workflows/standard.md');
const root = (files: Record<string, string>) => {
  const d = mkdtempSync(join(tmpdir(), 'chg78-'));
  mkdirSync(join(d, 'engineering/13-source/github/workflows'), { recursive: true });
  copyFileSync(standardMd, join(d, 'engineering/13-source/github/workflows/standard.md'));
  for (const [p, c] of Object.entries(files)) { mkdirSync(join(d, p, '..'), { recursive: true }); writeFileSync(join(d, p), c); }
  return d;
};
const judge = (d: string) => { const r = spawnSync('bash', [script, d], { encoding: 'utf8' }); let result: any = null; try { result = JSON.parse(r.stdout); } catch { /* no judge, no result */ } return result; };
// One conforming workflow of the capability alpha, as the standing judge Case (TC724) builds it.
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
const proto = '  verify-alpha-proto:\n    name: verify alpha (proto)\n    if: ${{ vars.KAAL_ALPHA_LANES }}';
const latest = '  verify-alpha-latest:\n    name: verify alpha (latest)\n    if: ${{ vars.KAAL_ALPHA_LANES }}';
const exporting = (w: string) => w.replace(proto, proto + '\n    outputs:\n      outcome: ${{ steps.v.outputs.outcome }}').replace(latest, latest + '\n    outputs:\n      outcome: ${{ steps.v.outputs.outcome }}');
const resultOnly = 'proto=${{ needs.verify-alpha-proto.result }} latest=${{ needs.verify-alpha-latest.result }}';
const withOutcome = 'proto=${{ needs.verify-alpha-proto.result }}/${{ needs.verify-alpha-proto.outputs.outcome }} latest=${{ needs.verify-alpha-latest.result }}/${{ needs.verify-alpha-latest.outputs.outcome }}';
const item11 = (w: string) => { const r = judge(root(tree(w))); assert.ok(r, 'the judge printed a result'); return Object.fromEntries((r.items ?? []).map((i: any) => [i.item, i.verdict]))[11]; };

test('GAP2: lanes that export nothing are judged as before: a result-only aggregate is accepted', () => {
  assert.ok(good.includes(resultOnly), 'the fixture passes results only');
  assert.equal(item11(good), 'PASS');
});

test('GAP2: lanes that export their outcome, with an aggregate that passes it, are accepted', () => {
  assert.equal(item11(exporting(good).replace(resultOnly, withOutcome)), 'PASS');
});

test('GAP2: lanes that export their outcome, with an aggregate that drops it, are an item 11 FAIL', () => {
  assert.equal(item11(exporting(good)), 'FAIL');
});

test('GAP2: dropping the outcome of one exporting lane is enough', () => {
  const one = good.replace(proto, proto + '\n    outputs:\n      outcome: ${{ steps.v.outputs.outcome }}');
  assert.equal(item11(one), 'FAIL');
  assert.equal(item11(one.replace(resultOnly, 'proto=${{ needs.verify-alpha-proto.result }}/${{ needs.verify-alpha-proto.outputs.outcome }} latest=${{ needs.verify-alpha-latest.result }}')), 'PASS');
});

test('GAP2: each exporting lane is tied to its own outcome: another lane\'s expression, a missing slash or a missing result is an item 11 FAIL', () => {
  const swapped = 'proto=${{ needs.verify-alpha-proto.result }}/${{ needs.verify-alpha-latest.outputs.outcome }} latest=${{ needs.verify-alpha-latest.result }}/${{ needs.verify-alpha-proto.outputs.outcome }}';
  assert.equal(item11(exporting(good).replace(resultOnly, swapped)), 'FAIL', 'the outcomes of the two lanes are swapped');
  const noSlash = 'proto=${{ needs.verify-alpha-proto.result }}${{ needs.verify-alpha-proto.outputs.outcome }} latest=${{ needs.verify-alpha-latest.result }}${{ needs.verify-alpha-latest.outputs.outcome }}';
  assert.equal(item11(exporting(good).replace(resultOnly, noSlash)), 'FAIL', 'the outcome is not the part after a slash');
  const onlyOutcome = 'proto=${{ needs.verify-alpha-proto.outputs.outcome }} latest=${{ needs.verify-alpha-latest.outputs.outcome }}';
  assert.equal(item11(exporting(good).replace(resultOnly, onlyOutcome)), 'FAIL', 'the GitHub result is dropped');
});

test('GAP2: an inline outputs mapping that exports outcome is recognised: dropping it is FAIL, passing it is PASS', () => {
  const inline = (w: string) => w.replace(proto, proto + '\n    outputs: { outcome: ${{ steps.v.outputs.outcome }} }').replace(latest, latest + '\n    outputs: {outcome: ${{ steps.v.outputs.outcome }}, other: x}');
  assert.equal(item11(inline(good)), 'FAIL', 'result-only aggregate with inline exports');
  assert.equal(item11(inline(good).replace(resultOnly, withOutcome)), 'PASS');
});

test('GAP2: an outputs declaration the judge cannot read is UNKNOWN, never read as exporting nothing', () => {
  for (const [what, decl] of [['an alias', '\n    outputs: *shared'], ['an expression', '\n    outputs: ${{ fromJSON(vars.OUT) }}']] as Array<[string, string]>) {
    const w = good.replace(proto, proto + decl);
    assert.equal(item11(w), 'UNKNOWN', what);
    assert.equal(item11(w.replace(resultOnly, withOutcome)), 'UNKNOWN', what + ' (even with the outcome passed)');
  }
  assert.equal(item11(good.replace(proto, proto + '\n    outputs:\n      other: x')), 'PASS', 'outputs without an outcome stay result-only');
});

test('GAP2: a quoted outputs key and any consistent block indentation are read, never taken for "exports nothing"', () => {
  const outcomeLine = (indent: number) => ' '.repeat(indent) + 'outcome: ${{ steps.v.outputs.outcome }}';
  for (const [what, decl] of [
    ['a double-quoted outputs key', '\n    "outputs":\n      outcome: ${{ steps.v.outputs.outcome }}'],
    ['a single-quoted outputs key', "\n    'outputs':\n      outcome: ${{ steps.v.outputs.outcome }}"],
    ['a quoted outcome key', '\n    outputs:\n      "outcome": ${{ steps.v.outputs.outcome }}'],
    ['seven spaces of indentation', '\n    outputs:\n' + outcomeLine(7)],
    ['eight spaces of indentation', '\n    outputs:\n' + outcomeLine(8)],
    ['outcome after another key', '\n    outputs:\n      other: x\n      outcome: ${{ steps.v.outputs.outcome }}'],
  ] as Array<[string, string]>) {
    const w = good.replace(proto, proto + decl);
    assert.equal(item11(w), 'FAIL', what + ': a result-only aggregate drops the exported outcome');
    assert.equal(item11(w.replace(resultOnly, withOutcome)), 'PASS', what + ': passing the outcome is accepted');
  }
});

test('GAP2: a block whose keys are indented inconsistently or with a tab cannot be read: UNKNOWN', () => {
  for (const [what, decl] of [
    ['a mix of indentations', '\n    outputs:\n        other: x\n      outcome: y'],
    ['a tab', '\n    outputs:\n\toutcome: y'],
    ['an empty block', '\n    outputs:'],
  ] as Array<[string, string]>) {
    assert.equal(item11(good.replace(proto, proto + decl)), 'UNKNOWN', what);
  }
});
