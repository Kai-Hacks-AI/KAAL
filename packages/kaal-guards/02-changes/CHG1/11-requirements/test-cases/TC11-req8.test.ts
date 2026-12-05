/*---
id: TC11
guid: 73c109cd-adca-4d23-9511-d96bb354ce64
verifies: [8ab3db89-5622-4693-b264-a8b9d92e0c76]
---*/
// Pass criterion: With a PASS, a FAIL, an UNKNOWN and a safeguard in ERROR the outcome is FAIL and nothing is lost; without the FAIL it is UNKNOWN; with only PASS and a safeguard in ERROR it is UNKNOWN, never PASS.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, declare, exit, codes } from './support.ts';

test('mixed outcomes are aggregated without losing UNKNOWN or ERROR executions', async () => {
  const c = await codes();
  const safeguards = (list: [string, string][]) => Object.fromEntries(list.map(([n, cmd]) => [`${n}/guards.json`, declare(n, cmd)]));
  const pass: [string, string] = ['p', exit(c.PASS)];
  const fail: [string, string] = ['f', exit(c.FAIL)];
  const unknown: [string, string] = ['u', exit(c.UNKNOWN)];
  const errored: [string, string] = ['x', 'kaal-no-such-command-xyz'];

  const all = run(safeguards([pass, fail, unknown, errored]));
  assert.ok(all.result, 'a result is printed');
  assert.equal(all.result.outcome, c.word.FAIL);
  assert.equal(all.status, c.FAIL);
  const status = (n: string) => all.report.safeguards.find((s: any) => s.name === n).status;
  assert.deepEqual([status('p'), status('f'), status('u'), status('x')], [c.word.PASS, c.word.FAIL, c.word.UNKNOWN, c.word.ERROR]);
  assert.deepEqual(all.report.counts, { [c.word.PASS]: 1, [c.word.FAIL]: 1, [c.word.UNKNOWN]: 1, [c.word.ERROR]: 1 });
  const named = JSON.stringify(all.result.diagnostics);
  assert.ok(named.includes('u') && named.includes('x'), 'the UNKNOWN and the safeguard in ERROR are named although the outcome is FAIL');

  const noFail = run(safeguards([pass, unknown, errored]));
  assert.equal(noFail.result.outcome, c.word.UNKNOWN);
  assert.equal(noFail.status, c.UNKNOWN);

  const withJudgement = run({ ...safeguards([pass]), 'j/guards.json': declare('j', exit(c.PASS), 'promotion', 'judgement') });
  assert.equal(withJudgement.result.outcome, c.word.PASS);
  assert.equal(withJudgement.report.counts[c.word.COMPLETED], 1);
  assert.equal(withJudgement.report.safeguards.find((s: any) => s.name === 'j').status, c.word.COMPLETED);

  const onlyErrored = run(safeguards([pass, errored]));
  assert.equal(onlyErrored.result.outcome, c.word.UNKNOWN);
  assert.notEqual(onlyErrored.status, c.PASS);
  assert.notEqual(onlyErrored.status, c.FAIL);
});
