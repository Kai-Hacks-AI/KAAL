// Case change/T7035 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7035';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: a PLAN with a claim of every known source, each with a Case and a Testing observation of RED for this Change and start, passes';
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
  const claims = SOURCES.map((s, i) => claim(i, s));
  const cases = SOURCES.map((_, i) => kase(9000 + i, i));
  const observations = SOURCES.map((_, i) => seen(9000 + i));
  const r = judgeEntry(facts({ claims, cases, observations }));
  assert.equal(r.verdict, 'PASS');
  assert.deepEqual(r.findings, []);
  assert.equal(r.applies, true);
}
test(id, () => run());
