// Case change/T7036 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7036';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: no claim or a claim of an unknown source is a finding, and facts that are missing or not valid are UNKNOWN';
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
  assert.deepEqual(kinds(judgeEntry(facts())), ['no-claim']);
  const bad = judgeEntry(facts({ claims: [claim(1, 'whim')], cases: [kase(9001, 1)], observations: [seen(9001)] }));
  assert.equal(bad.verdict, 'FAIL');
  assert.deepEqual(kinds(bad), ['unknown-source']);
  const notValid = [
    {}, { claims: 'x' }, { cases: null }, { observations: 'red' }, { claims: [{ source: 'intent' }] },
    { change: undefined }, { start: '' }, { accepted: ['claim/1'] }, { accepted: { schema: 'x', entries: [] } },
    { accepted: { schema: 'kaal-controls/accepted-red@1', entries: 'x' } },
  ];
  for (const o of notValid) {
    const r = judgeEntry(facts(o));
    assert.equal(r.verdict, 'UNKNOWN', JSON.stringify(o));
    assert.ok(r.message.length > 0, 'no cause');
  }
  // caller-shaped data is not an observation: without provenance the verdict is UNKNOWN naming the case, never PASS
  const noProvenance = [(o) => delete o.record, (o) => { o.record = { schema: 'x', id: 'obs/1' }; }, (o) => { o.record = { schema: 'kaal-testing/observation@1', id: '' }; }, (o) => delete o.examined];
  for (const strip of noProvenance) {
    const o = seen(9001);
    strip(o);
    const r = judgeEntry(facts({ claims: [claim(1)], cases: [kase(9001, 1)], observations: [o] }));
    assert.equal(r.verdict, 'UNKNOWN');
    assert.match(r.message, /T9001/);
  }
  assert.equal(judgeEntry().verdict, 'UNKNOWN');
}
test(id, () => run());
