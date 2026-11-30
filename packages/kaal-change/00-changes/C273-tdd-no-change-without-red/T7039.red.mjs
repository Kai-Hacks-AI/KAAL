// Case change/T7039 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7039';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: an existing debt passes only with its entry in the accepted record';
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
  const debt = claim(1, 'architecture', { debt: true });
  const base = { claims: [debt], cases: [kase(9001, 1)], observations: [seen(9001)] };
  assert.equal(judgeEntry(facts({ ...base, accepted: record(['claim/1']) })).verdict, 'PASS');
  assert.deepEqual(kinds(judgeEntry(facts({ ...base, accepted: record(['claim/2']) }))), ['debt-not-accepted']);
  assert.deepEqual(kinds(judgeEntry(facts({ ...base }))), ['debt-not-accepted']);
  const sorted = judgeEntry(facts({ claims: [debt, claim(2, 'whim')], cases: [], accepted: record() }));
  const keys = sorted.findings.map((f) => `${f.kind}:${f.claim}`);
  assert.deepEqual(keys, [...keys].sort(), 'findings are not sorted');
}
test(id, () => run());
