// Case change/T7038 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7038';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: a refactoring or a tidying is not exempt, it needs a claim and a Case observed RED against the present state';
const SOURCES = ['intent', 'functional', 'non-functional', 'architecture', 'operations', 'defects'];
const CHANGE = 'change/C273';
const START = 'rev-start';
const claim = (n, source = 'intent', extra = {}) => ({ id: `claim/${n}`, source, ...extra });
const kase = (n, c) => ({ id: `change/T${n}`, claim: `claim/${c}` });
const seen = (n, over = {}) => ({ case: `change/T${n}`, change: CHANGE, start: START, result: 'red', examined: START, record: { schema: 'kaal-testing/observation@1', id: `obs/${n}` }, ...over });
const record = (ids = []) => ({ schema: 'kaal-controls/accepted-red@1', entries: ids.map((i) => ({ id: i, reference: 'controls/C220' })) });
const facts = (o = {}) => ({ change: CHANGE, start: START, claims: [], cases: [], observations: [], accepted: record(), ...o });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const tidy = (o) => judgeEntry(facts({ claims: [claim(1, 'architecture')], ...o }));
  assert.equal(tidy({ cases: [kase(9001, 1)], observations: [seen(9001)] }).verdict, 'PASS');
  assert.deepEqual(kinds(tidy({})), ['claim-without-case']);
  assert.deepEqual(kinds(tidy({ cases: [kase(9001, 1)] })), ['case-not-observed']);
  assert.deepEqual(kinds(judgeEntry(facts({ cases: [kase(9001, 1)], observations: [seen(9001)] }))), ['no-claim']);
}
test(id, () => run());
