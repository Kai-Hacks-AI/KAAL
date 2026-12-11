/*---
id: TC630
guid: 9940abdf-45d7-42f2-8538-18d40505b0ef
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Engineering Case (Target Testing) of the workflows GitHub judges. It reads the sources of this folder: `github.yml` and the two reusable workflows it calls.
// It holds what CHG22's TC41 held, on these sources: the policy file, one line per aspect, a skipped job where the review does not apply, the alerts by severity, the triggers, pinned actions, minimal permissions.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('./', import.meta.url);
const read = (f: string) => (existsSync(new URL(f, dir)) ? readFileSync(new URL(f, dir), 'utf8') : '');
const caller = read('github.yml'), codeql = read('github-codeql.yml'), review = read('github-dependency-review.yml');
const all = caller + codeql + review;

test('the GitHub workflow is named GitHub and calls one analysis per language and one dependency review', () => {
  assert.ok(caller && codeql && review, 'github.yml, github-codeql.yml and github-dependency-review.yml exist');
  assert.match(caller, /^name: GitHub$/m);
  assert.match(caller, /name: check code \(Actions\)/, 'the readable name of actions');
  assert.match(caller, /name: check code \(JS\/TS\)/, 'the readable name of javascript-typescript');
  assert.match(caller, /name: check dependencies$/m, 'one dependency job');
  assert.match(caller, /language: actions/);
  assert.match(caller, /language: javascript-typescript/);
  assert.doesNotMatch(all, /analyze code/, 'the old name is gone');
  assert.doesNotMatch(caller, /name:[^\n]*\$\{\{ *matrix\./, 'a row that may be required has no matrix name');
});

test('the dependency review decides applicability first, skips (never greens) when it does not apply, and reads one policy file', () => {
  assert.match(review, /name: identify dependency change$/m, 'applicability is decided first');
  assert.match(review, /needs: identify-dependency-change|needs: \[?identify/, 'the review waits for the selection');
  assert.match(review, /if: needs\.[\w-]+\.outputs\.\w+ == 'true'/, 'not applicable means skipped, not green');
  assert.match(review, /GITHUB_STEP_SUMMARY/, 'the job summary is the person-facing layer');
  for (const aspect of ['Vulnerabilities', 'Licenses', 'Packages', 'OpenSSF']) assert.match(review, new RegExp(aspect), aspect + ' has its line');
  assert.ok(review.includes('engineering/.kaal/config/dependency-review.json'), 'thresholds and lists come from the one policy file');
});

test('the code analysis lists alerts by severity from its own SARIF file; no SARIF file is a FAIL', () => {
  assert.match(codeql, /sarif/i, 'the code summary is read from the analysis results');
  for (const sev of ['critical', 'high', 'medium', 'low']) assert.match(codeql, new RegExp(sev), 'alerts are listed by severity: ' + sev);
  assert.match(codeql, /GITHUB_STEP_SUMMARY/);
  assert.match(codeql, /FAIL: the analysis wrote no SARIF file/, 'a missing result is a FAIL, never a PASS');
});

test('the triggers: push is for main only, a pull request covers main and the collectors, merge group and the weekly schedule stay', () => {
  assert.match(caller, /push:\s*\n\s*branches: \[main\]\s*\n/, 'push covers main only');
  assert.doesNotMatch(caller, /push:\s*\n\s*branches: \[[^\]]*kaal/, 'no push on kaal branches');
  assert.match(caller, /pull_request:\s*\n\s*branches: \[main, "kaal\/\*\*"\]/);
  assert.match(caller, /merge_group:/);
  assert.match(caller, /schedule:/);
});

test('nothing is widened: pinned actions, security events written only where the analysis runs', () => {
  assert.ok(codeql.includes('github/codeql-action/init@24c54180a607b1449ed407dd24f251e4e9147c8d'), 'init is pinned to a commit');
  assert.ok(codeql.includes('github/codeql-action/analyze@24c54180a607b1449ed407dd24f251e4e9147c8d'), 'analyze is pinned to a commit');
  assert.ok(review.includes('actions/dependency-review-action@a1d282b36b6f3519aa1f3fc636f609c47dddb294'), 'the review action is pinned to a commit');
  assert.equal((codeql.match(/security-events: write/g) ?? []).length, 1, 'only the analysis job writes security events');
  assert.doesNotMatch(review, /security-events: write/, 'the review never writes security events');
  const calls = caller.split(/^  (?=[a-z-]+:\n)/m);
  const dependencies = calls.find((j) => /name: check dependencies/.test(j)) ?? '';
  assert.ok(dependencies, 'the dependencies call exists');
  assert.doesNotMatch(dependencies, /security-events/, 'its call grants no security events');
  assert.equal((caller.match(/security-events: write/g) ?? []).length, 2, 'only the two code calls grant it');
  assert.doesNotMatch(all, /continue-on-error|\|\|\s*true/);
});
