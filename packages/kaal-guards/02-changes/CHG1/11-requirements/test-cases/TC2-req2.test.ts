/*---
id: TC2
guid: 70f4c7c2-674a-4662-9506-ed68d2987fad
verifies: [50a5b436-219f-4d81-8a61-219ebe339a91]
---*/
// Pass criterion: A completed judgement is judged and never PASS, a declaration without a kind is UNKNOWN; the result is one kaal-shares/result@1 line; the failing safeguard's exit code and output appear unchanged in detail, JSON output is carried as found, and the exit code is the SHARES code for FAIL; UNKNOWN and an undefined exit code give the SHARES UNKNOWN, never FAIL or PASS; a failed execution gives the SHARES execution-failed code.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit, codes } from './support.ts';

test('exit codes and output pass through uninterpreted', async () => {
  const { PASS, FAIL } = await codes();
  const { status, result, report } = run({
    'ok/guards.json': declare('ok', `node -e "console.log(JSON.stringify({exit:2,verdict:'UNKNOWN'}))"`),
    'bad/guards.json': declare('bad', `node -e "console.error('boom');process.exit(1)"`),
  });
  assert.ok(report, 'a report is printed');
  const bad = report.safeguards.find((x: any) => x.name === 'bad');
  assert.equal(bad.exitCode, 1);
  assert.match(bad.stderr, /boom/);
  const ok = report.safeguards.find((x: any) => x.name === 'ok');
  assert.deepEqual(ok.output, { exit: 2, verdict: 'UNKNOWN' });
  for (const key of ['verdict', 'passed', 'met']) assert.equal(key in report, false);
  assert.equal(result.schema, 'kaal-shares/result@1');
  assert.equal(result.outcome, 'FAIL');
  assert.equal(status, FAIL);
});

test('a safeguard that exited UNKNOWN is not collapsed into FAIL', async () => {
  const { PASS, FAIL, UNKNOWN } = await codes();
  const unknown = run({ 'u/guards.json': declare('u', exit(UNKNOWN)), 'p/guards.json': declare('p', exit(PASS)) });
  assert.ok(unknown.report, 'a report is printed');
  assert.equal(unknown.status, UNKNOWN);
  assert.notEqual(unknown.status, FAIL);
  assert.equal(unknown.result.outcome, 'UNKNOWN');
});

test('an exit code the contract does not define is never a PASS or FAIL', async () => {
  const { UNKNOWN } = await codes();
  const odd = run({ 'guards.json': declare('odd', exit(42)) });
  assert.ok(odd.report, 'a report is printed');
  assert.equal(odd.report.safeguards[0].exitCode, 42);
  assert.equal(odd.result.outcome, 'UNKNOWN');
  assert.equal(odd.status, UNKNOWN);
});

test('the SHARES envelope is the last stdout line and a failed execution exits as the contract says', async () => {
  const { FAILED } = await codes();
  const gone = run({}, 'promotion', {}, '/nonexistent/kaal-guards-root');
  assert.ok(gone.result, 'a result is printed');
  assert.equal(gone.result.execution, 'failed');
  assert.equal(gone.status, FAILED);
});

test('a completed judgement is never a PASS and a missing kind is invalid', async () => {
  const { PASS, UNKNOWN } = await codes();
  const only = run({ 'j/guards.json': declare('j', exit(0), 'promotion', 'judgement') });
  assert.ok(only.report, 'a report is printed');
  assert.equal(only.report.safeguards[0].status, 'judged');
  assert.equal(only.result.outcome, 'UNKNOWN');
  assert.equal(only.status, UNKNOWN);
  assert.notEqual(only.status, PASS);
  const noKind = run({ 'g/guards.json': declare('g', exit(0), 'promotion', undefined) });
  assert.ok(noKind.result, 'a result is printed');
  assert.equal(noKind.result.outcome, 'UNKNOWN');
  assert.equal(noKind.status, UNKNOWN);
});
