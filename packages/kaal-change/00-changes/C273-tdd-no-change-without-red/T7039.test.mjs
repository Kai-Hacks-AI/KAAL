// Case change/T7039 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7039';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: an existing debt passes only with its RED in the run and its entry in the accepted record, read apart';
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
  const debt = claim(1, 'architecture', { debt: true });
  const base = { claims: [debt], cases: [kase(9001, 1)] };
  assert.equal(judgeEntry(facts({ ...base, run: runOf([9001]), accepted: record(['claim/1']) })).verdict, 'PASS');
  assert.deepEqual(kinds(judgeEntry(facts({ ...base, run: runOf([9001]), accepted: record(['claim/2']) }))), ['debt-not-accepted']);
  assert.deepEqual(kinds(judgeEntry(facts({ ...base, run: runOf([9001]) }))), ['debt-not-accepted']);
  // the entry never stands in for the run
  const green = runOf([], { outcomes: [{ case: 'change/T9001', outcome: 'green' }] });
  assert.deepEqual(kinds(judgeEntry(facts({ ...base, run: green, accepted: record(['claim/1']) }))), ['case-not-red']);
  const sorted = judgeEntry(facts({ claims: [debt, claim(2, 'whim')], cases: [], accepted: record() }));
  const keys = sorted.findings.map((f) => `${f.kind}:${f.claim}`);
  assert.deepEqual(keys, [...keys].sort(), 'findings are not sorted');
}
test(id, () => run());
