/*---
id: TC625
guid: dd9c15f3-3336-4a5b-bc61-84e2ed4522f9
verifies: [e1fb3c05-1f91-4aa6-b822-f8e58aaa66b4]
---*/
// Change Test Case of CHG39: it dies with the Change. It carries on what CHG22's TC41 held, on the new workflow sources.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const wf = repo + 'engineering/13-source/github/workflows/';
const read = (f: string) => (existsSync(wf + f) ? readFileSync(wf + f, 'utf8') : '');
const caller = read('github.yml'), codeql = read('github-codeql.yml'), review = read('github-dependency-review.yml');
const all = caller + codeql + review;

test('GAP5: the dependency review keeps its policy, its lines and its skipped job', () => {
  assert.ok(review, 'github-dependency-review.yml exists');
  assert.match(review, /name: identify dependency change$/m, 'applicability is decided first');
  assert.match(review, /needs: identify-dependency-change|needs: \[?identify/, 'the review waits for the selection');
  assert.match(review, /if: needs\.[\w-]+\.outputs\.\w+ == 'true'/, 'not applicable means skipped, not green');
  assert.match(review, /GITHUB_STEP_SUMMARY/, 'layer three is the job summary');
  for (const aspect of ['Vulnerabilities', 'Licenses', 'Packages', 'OpenSSF']) assert.match(review, new RegExp(aspect), aspect + ' has its line');
  assert.match(review, /engineering\/\.kaal\/config\/dependency-review\.json/, 'thresholds and lists come from the one policy file');
});

test('GAP5: the code analysis lists alerts by severity from its own SARIF file, one language per call', () => {
  assert.ok(codeql, 'github-codeql.yml exists');
  assert.match(codeql, /sarif/i, 'the code summary is read from the analysis results');
  for (const sev of ['critical', 'high', 'medium', 'low']) assert.match(codeql, new RegExp(sev), 'alerts are listed by severity: ' + sev);
  assert.match(caller, /language: actions/);
  assert.match(caller, /language: javascript-typescript/);
  assert.doesNotMatch(all, /analyze code/, 'the old name is gone');
});

test('GAP5: the triggers: push is for main only, the pull request covers main and the collectors', () => {
  assert.match(caller, /push:\s*\n\s*branches: \[main\]\s*\n/, 'push covers main only');
  assert.doesNotMatch(caller, /push:\s*\n\s*branches: \[[^\]]*kaal/, 'no push on kaal branches');
  assert.match(caller, /pull_request:\s*\n\s*branches: \[main, "kaal\/\*\*"\]/);
  assert.match(caller, /merge_group:/);
  assert.match(caller, /schedule:/);
});

test('GAP5: nothing is widened: pinned actions, security events written only where the analysis runs', () => {
  assert.match(codeql, /github\/codeql-action\/init@24c54180a607b1449ed407dd24f251e4e9147c8d/);
  assert.match(codeql, /github\/codeql-action\/analyze@24c54180a607b1449ed407dd24f251e4e9147c8d/);
  assert.match(review, /actions\/dependency-review-action@a1d282b36b6f3519aa1f3fc636f609c47dddb294/);
  assert.equal((codeql.match(/security-events: write/g) ?? []).length, 1, 'the analysis job is the only one that writes security events in the reusable workflow');
  assert.doesNotMatch(review, /security-events: write/, 'the review never writes security events');
  const dependenciesJob = caller.split(/^  (?=[a-z-]+:\n)/m).find((j) => /name: check dependencies/.test(j)) ?? '';
  assert.ok(dependenciesJob, 'the dependencies call exists');
  assert.doesNotMatch(dependenciesJob, /security-events/, 'its call grants no security events');
  assert.doesNotMatch(all, /continue-on-error|\|\|\s*true/);
});

test('GAP5: the replacement is a permanent Case beside the sources, and TC41 is retired', () => {
  const permanent = read('github.case.test.ts');
  assert.ok(permanent, 'github.case.test.ts exists beside the workflow sources');
  for (const held of ['engineering/.kaal/config/dependency-review.json', 'Vulnerabilities', 'Licenses', 'Packages', 'OpenSSF', 'security-events: write', 'sarif', 'github/codeql-action/init@24c54180a607b1449ed407dd24f251e4e9147c8d', 'actions/dependency-review-action@a1d282b36b6f3519aa1f3fc636f609c47dddb294', 'merge_group', 'schedule'])
    assert.ok(permanent.toLowerCase().includes(held.toLowerCase()), 'the permanent Case holds: ' + held);
  assert.ok(!existsSync(repo + 'engineering/.kaal/02-changes/CHG22/gaps/GAP1-engineering-checks-are-one-workflow.case.test.ts'), 'TC41 is retired');
});
