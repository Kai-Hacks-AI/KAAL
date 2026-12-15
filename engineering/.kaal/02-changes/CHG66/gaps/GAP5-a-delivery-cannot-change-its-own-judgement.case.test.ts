/*---
id: TC735
guid: 34439693-c60e-4c67-a096-7ecae26a0eaf
verifies: [49304c8c-17dd-4d73-89ac-8f07967d77d2]
---*/
// Change Test Case of CHG66: it dies with the Change (the same tests stand on in TC734). The real judge and the real step: a delivery cannot change its own judgement criteria.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const sourcePath = 'engineering/13-source/github/workflows/kaal-engineering.yml';
const src = existsSync(join(repo, sourcePath)) ? readFileSync(join(repo, sourcePath), 'utf8') : '';
const lines = src.split('\n');
// The row `verify engineering workflows` of the source workflow, and the script of its step `judge`.
const row = () => { const i = lines.findIndex((l) => l === '  verify-engineering-workflows:'); if (i < 0) return ''; let j = i + 1; while (j < lines.length && !/^  [A-Za-z0-9-]+:\s*$/.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };
const script = () => { const r = row().split('\n'); const i = r.findIndex((l) => /^ {8}run: \|\s*$/.test(l)); if (i < 0) return ''; const out: string[] = []; for (const l of r.slice(i + 1)) { if (l.trim() !== '' && !/^ {10}/.test(l)) break; out.push(l.slice(10)); } return out.join('\n'); };
const git = (cwd: string, ...a: string[]) => spawnSync('git', ['-c', 'user.email=t@example.org', '-c', 'user.name=t', ...a], { cwd, encoding: 'utf8' });
const put = (d: string, p: string, c: string) => { mkdirSync(join(d, dirname(p)), { recursive: true }); writeFileSync(join(d, p), c); };
// The environment is faked (a delivery checkout and a checkout of main, each a git repository, the two files GitHub provides for output and summary); the step script is the real one from the source workflow.
const fixture = (judge: { stub?: { rc: number; out: string }; real?: boolean } | null) => {
  const d = mkdtempSync(join(tmpdir(), 'chg66-'));
  mkdirSync(join(d, 'main-checkout/.github/scripts'), { recursive: true });
  for (const p of [d, join(d, 'main-checkout')]) { git(p, 'init', '-q'); git(p, 'commit', '-q', '--allow-empty', '-m', 'x'); }
  copyFileSync(join(repo, 'engineering/13-source/github/workflows/standard.md'), (mkdirSync(join(d, 'main-checkout/engineering/13-source/github/workflows'), { recursive: true }), join(d, 'main-checkout/engineering/13-source/github/workflows/standard.md')));
  const sh = join(d, 'main-checkout/.github/scripts/judge-workflows.sh');
  if (judge?.stub) writeFileSync(sh, '#!/usr/bin/env bash\ncat "$JUDGE_OUT"\nexit "$JUDGE_RC"\n');
  if (judge?.real) copyFileSync(join(repo, 'engineering/13-source/github/scripts/judge-workflows.sh'), sh);
  return d;
};
const step = (d: string, env: Record<string, string> = {}) => {
  rmSafe(join(d, 'out')); rmSafe(join(d, 'sum'));
  const r = spawnSync('bash', ['-c', script()], { cwd: d, encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: join(d, 'out'), GITHUB_STEP_SUMMARY: join(d, 'sum'), ...env } });
  const out = existsSync(join(d, 'out')) ? readFileSync(join(d, 'out'), 'utf8') : '';
  const line = out.split('\n').find((l) => l.startsWith('result=')) ?? '';
  let result: any = null; try { result = JSON.parse(line.slice('result='.length)); } catch { /* no result */ }
  return { code: r.status, result, summary: existsSync(join(d, 'sum')) ? readFileSync(join(d, 'sum'), 'utf8') : '', stderr: r.stderr };
};
const rmSafe = (p: string) => { try { writeFileSync(p, ''); } catch { /* none */ } };
const head = (d: string) => git(d, 'rev-parse', 'HEAD').stdout.trim();

const standardPath = join(repo, 'engineering/13-source/github/workflows/standard.md');
const std = readFileSync(standardPath, 'utf8');
// A delivery whose own copy of the standard has been weakened (item 4 removed) and extended (an item 14 added), with a workflow that breaks item 4.
const weakened = std.split('\n').filter((l) => !/^4\. \*\*/.test(l)).concat(['14. **A new rule of the delivery.** Nothing of main.']).join('\n');
const broken = [
  'name: KAAL alpha', 'on: pull_request', 'jobs:',
  '  verify-alpha-standard:', '    name: verify alpha standard', '    steps:',
  '      - run: |', '          result=$(jq -nc \'{outcome: "PASS"}\')', '          echo "result=$result" >> "$GITHUB_OUTPUT"', '',
].join('\n');
const alphaTree = (standard: string) => {
  const d = fixture({ real: true });
  put(d, 'engineering/13-source/github/workflows/standard.md', standard);
  put(d, 'engineering/.kaal/config/engineering.conf', 'workflows =\n');
  put(d, 'packages/kaal-alpha/package.json', pkgJson);
  put(d, '.github/workflows/kaal-alpha.yml', broken);
  git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'tree');
  return d;
};
const pkgJson = JSON.stringify({ name: '@kaihacksai/kaal-alpha' });
const mainStd = (d: string) => join(d, 'main-checkout/engineering/13-source/github/workflows/standard.md');
const run = (d: string, args: string[]) => { const r = spawnSync('bash', [join(d, 'main-checkout/.github/scripts/judge-workflows.sh'), ...args, d], { encoding: 'utf8' }); return { code: r.status, out: r.stdout }; };

test('the judge takes the standard it is given: the weakened standard of the delivery no longer decides the verdict', () => {
  const d = alphaTree(weakened);
  const own = JSON.parse(run(d, []).out); const given = JSON.parse(run(d, ['--standard', mainStd(d)]).out);
  assert.ok(!own.items.some((i: any) => i.item === 4), 'without the option the delivery\'s own standard is read (the weakened one has no item 4)');
  assert.ok(given.items.some((i: any) => i.item === 4 && i.verdict === 'FAIL'), 'with main\'s standard item 4 is judged and FAIL');
  assert.ok(!given.items.some((i: any) => i.item === 14), 'an item the delivery invents is not judged');
});

test('the same findings come out whether the delivery weakens its standard or not', () => {
  const intact = JSON.parse(run(alphaTree(std), ['--standard', standardPath]).out);
  const changed = JSON.parse(run(alphaTree(weakened), ['--standard', standardPath]).out);
  assert.deepEqual(changed, intact);
});

test('the real step passes main\'s standard, so a weakened standard of the delivery cannot turn the recorded verdict', () => {
  const intact = step(alphaTree(std)); const changed = step(alphaTree(weakened));
  assert.ok(intact.result && changed.result, 'both runs wrote a result');
  assert.equal(changed.result.outcome, 'FAIL');
  for (const k of ['outcome', 'counts', 'failed', 'findings', 'judge']) assert.deepEqual(changed.result[k], intact.result[k], k);
  assert.ok(changed.result.failed.some((f: string) => f.startsWith('item 4:')), 'item 4 stays an open finding');
});

test('the result still names the delivery revision and the revision of main whose judge and standard decided it', () => {
  const d = alphaTree(weakened);
  const { result } = step(d);
  assert.equal(result.artifact, head(d));
  assert.equal(result.judge, head(join(d, 'main-checkout')));
});
