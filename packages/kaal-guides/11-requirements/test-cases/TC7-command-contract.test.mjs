/*---
id: TC7
guid: 24f485bc-13e0-4c6d-81c3-15f39328ab64
verifies: [2fcb22bd-fdcc-4a6c-871e-438fc318a4d5]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, skillDir, lastResult, conformance } from './fixtures/command.mjs';

// GUIDES expects: a conforming Skill completes with PASS, a non-conforming one completes with FAIL,
// misuse or an unavailable validator is an ERROR execution (no outcome). SHARES judges conformance and exit codes.
const EXPECT = [
  ['valid Skill', ['verify', () => skillDir('valid')], 'COMPLETED', 'PASS', 0],
  ['invalid Skill', ['verify', () => skillDir('invalid')], 'COMPLETED', 'FAIL', 1],
];

test('REQ3: verify completes with a result SHARES accepts', (context) => {
  for (const [label, [verb, dir], execution, outcome, exit] of EXPECT) {
    const r = run([verb, dir()]);
    const result = lastResult(r.stdout);
    assert.equal(result?.execution, execution, label);
    assert.equal(result?.outcome, outcome, label);
    assert.equal(r.status, exit, label);
    const c = conformance(r);
    if (!c) return context.todo('UNKNOWN: kaal-shares check is not available');
    assert.equal(c.result?.outcome, 'PASS', label + ': ' + JSON.stringify(c.result?.diagnostics));
  }
});

test('REQ3: misuse and an unavailable validator are ERROR executions', (context) => {
  const cases = [run(['verify']), run(['nonsense']), run(['verify', skillDir('missing')]), run(['verify', skillDir('valid')], { PATH: '/nonexistent' })];
  for (const r of cases) {
    const result = lastResult(r.stdout);
    assert.equal(result?.execution, 'ERROR');
    assert.equal(r.status, 3);
  }
  const bin = conformance(cases[0]);
  if (!bin) return context.todo('UNKNOWN: kaal-shares check is not available');
  for (const r of cases) assert.equal(conformance(r)?.result?.outcome, 'PASS');
});

test('REQ3: help on stdout, exit 0', () => {
  for (const a of ['help', '--help', '-h']) {
    const r = run([a]);
    assert.equal(r.status, 0);
    assert.match(r.stdout, /kaal-guides verify/);
  }
});
