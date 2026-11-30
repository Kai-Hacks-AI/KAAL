// Case change/T7037 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7037';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: a claim without a Case, a Case that is not RED in the run, and a run for another Change or start are findings';
const SOURCES = ['intent', 'functional', 'non-functional', 'architecture', 'operations', 'defects'];
const CHANGE = 'change/C273';
const START = 'rev-start';
const claim = (n, source = 'intent', extra = {}) => ({ id: `claim/${n}`, source, ...extra });
const kase = (n, c) => ({ id: `change/T${n}`, claim: `claim/${c}` });
// Testing's run record: the declared Cases were run against the examined revision
const runOf = (ids = [], over = {}) => ({ schema: 'kaal-testing/run@1', id: 'run/1', change: CHANGE, examined: START, complete: true, outcomes: ids.map((n) => ({ case: `change/T${n}`, outcome: 'red' })), ...over });
const record = (ids = []) => ({ schema: 'kaal-controls/accepted-red@1', entries: ids.map((i) => ({ id: i, reference: 'controls/C220' })) });
const facts = (o = {}) => ({ change: CHANGE, start: START, claims: [], cases: [], run: runOf(), accepted: record(), ...o });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const none = judgeEntry(facts({ claims: [claim(1), claim(2, 'defects')], cases: [kase(9001, 1)], run: runOf([9001]) }));
  assert.deepEqual(kinds(none), ['claim-without-case']);
  assert.match(none.message, /claim\/2/);
  const w = { claims: [claim(1)], cases: [kase(9001, 1)] };
  for (const outcome of ['green', 'error', 'skipped']) {
    const r = judgeEntry(facts({ ...w, run: runOf([], { outcomes: [{ case: 'change/T9001', outcome }] }) }));
    assert.deepEqual(kinds(r), ['case-not-red'], outcome);
  }
  for (const over of [{ change: 'change/C1' }, { examined: 'rev-other' }]) {
    const r = judgeEntry(facts({ ...w, run: runOf([9001], over) }));
    assert.deepEqual(kinds(r), ['run-mismatch'], JSON.stringify(over));
  }
  const one = judgeEntry(facts({ claims: [claim(1)], cases: [kase(9001, 1), kase(9002, 1)], run: runOf([9001], { outcomes: [{ case: 'change/T9001', outcome: 'red' }, { case: 'change/T9002', outcome: 'green' }] }) }));
  assert.equal(one.verdict, 'PASS', 'one Case that is RED is enough for the claim');
  const flag = judgeEntry(facts({ claims: [claim(1)], cases: [{ ...kase(9001, 1), red: true }], run: runOf([]) }));
  assert.equal(flag.verdict, 'UNKNOWN', 'a flag on a Case is not an outcome');
}
test(id, () => run());
