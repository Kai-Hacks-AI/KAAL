// Case change/T7038 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7038';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: a refactoring or a tidying is not exempt, it needs a claim and a Case that is RED in the run';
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
  const tidy = (o) => judgeEntry(facts({ claims: [claim(1, 'architecture')], ...o }));
  assert.equal(tidy({ cases: [kase(9001, 1)], run: runOf([9001]) }).verdict, 'PASS');
  assert.deepEqual(kinds(tidy({})), ['claim-without-case']);
  assert.deepEqual(kinds(tidy({ cases: [kase(9001, 1)], run: runOf([], { outcomes: [{ case: 'change/T9001', outcome: 'green' }] }) })), ['case-not-red']);
  assert.deepEqual(kinds(judgeEntry(facts({ cases: [kase(9001, 1)], run: runOf([9001]) }))), ['no-claim']);
}
test(id, () => run());
