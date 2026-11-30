// Case change/T7037 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7037';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: a claim without a Case, a Case with no observation and an observation for another Change or start or not RED are findings';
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
  const none = judgeEntry(facts({ claims: [claim(1), claim(2, 'defects')], cases: [kase(9001, 1)], observations: [seen(9001)] }));
  assert.deepEqual(kinds(none), ['claim-without-case']);
  assert.match(none.message, /claim\/2/);
  const unseen = judgeEntry(facts({ claims: [claim(1)], cases: [kase(9001, 1)] }));
  assert.deepEqual(kinds(unseen), ['case-not-observed']);
  for (const over of [{ change: 'change/C1' }, { start: 'rev-other' }, { examined: 'rev-other' }, { result: 'green' }]) {
    const r = judgeEntry(facts({ claims: [claim(1)], cases: [kase(9001, 1)], observations: [seen(9001, over)] }));
    assert.deepEqual(kinds(r), ['observation-mismatch'], JSON.stringify(over));
  }
  const one = judgeEntry(facts({ claims: [claim(1)], cases: [kase(9001, 1), kase(9002, 1)], observations: [seen(9001, { start: 'rev-other' }), seen(9002)] }));
  assert.equal(one.verdict, 'PASS', 'one valid observation is enough');
  const flag = judgeEntry(facts({ claims: [claim(1)], cases: [{ ...kase(9001, 1), red: true }] }));
  assert.deepEqual(kinds(flag), ['case-not-observed'], 'a flag from the caller is not evidence');
}
test(id, () => run());
