/*---
id: TC41
guid: 98e9ca97-86d7-45e8-b654-dd3ceeb71bd5
verifies: [c8501700-f60c-4106-8416-87012be679c8]
---*/
// Change Case of CHG22: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const file = new URL('../../../wiring/workflows/kaal-engineering.yml', import.meta.url);
const y = existsSync(file) ? readFileSync(file, 'utf8') : '';

test('GAP1: one workflow named KAAL Engineering holds both checks, with the proposed job names', () => {
  assert.ok(y, 'kaal-engineering.yml is the source of the workflow');
  assert.match(y, /^name: KAAL Engineering$/m);
  assert.match(y, /name: check code \(\$\{\{ matrix\.name \}\}\)/);
  assert.match(y, /name: GitHub Actions/, 'the readable name of actions');
  assert.match(y, /name: JavaScript\/TypeScript/, 'the readable name of javascript-typescript');
  assert.match(y, /name: check dependencies$/m, 'one dependency job, layer two');
  assert.match(y, /name: select dependency changes$/m, 'applicability is decided first');
  assert.match(y, /needs: select-dependency-changes|needs: \[?select/, 'the dependency job waits for the selection');
  assert.match(y, /if: needs\.[\w-]+\.outputs\.\w+ == 'true'/, 'not applicable means skipped, not green');
  assert.match(y, /GITHUB_STEP_SUMMARY/, 'layer three is the job summary');
  for (const aspect of ['Vulnerabilities', 'Licenses', 'Packages', 'OpenSSF']) assert.match(y, new RegExp(aspect), aspect + ' has its line');
  assert.match(y, /dependency-review\.json/, 'thresholds and lists come from the one policy file');
  assert.match(y, /language: actions/);
  assert.match(y, /language: javascript-typescript/);
  assert.doesNotMatch(y, /analyze code/, 'the old name is gone');
  assert.match(y, /sarif/i, 'the code summary is read from the analysis results');
  for (const sev of ['critical', 'high', 'medium', 'low']) assert.match(y, new RegExp(sev), 'alerts are listed by severity: ' + sev);
});

test('GAP1: a pull request shows one analysis: push is for main only, the other triggers stay', () => {
  assert.match(y, /push:\s*\n\s*branches: \[main\]\s*\n/, 'push covers main only');
  assert.doesNotMatch(y, /push:\s*\n\s*branches: \[[^\]]*kaal/, 'no push on kaal branches');
  assert.match(y, /pull_request:\s*\n\s*branches: \[main, "kaal\/\*\*"\]/);
  assert.match(y, /merge_group:/);
  assert.match(y, /schedule:/);
});

test('GAP1: nothing is widened: pinned actions, minimal permissions per job', () => {
  assert.match(y, /github\/codeql-action\/init@24c54180a607b1449ed407dd24f251e4e9147c8d/);
  assert.match(y, /actions\/dependency-review-action@a1d282b36b6f3519aa1f3fc636f609c47dddb294/);
  assert.equal((y.match(/security-events: write/g) ?? []).length, 1, 'only the analysis job writes security events');
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true/);
});
