// Case change/T7036 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7036';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: no claim or a claim of an unknown source is a finding, and facts that are missing or not valid, or a start that cannot be examined, are UNKNOWN';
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
  assert.deepEqual(kinds(judgeEntry(facts())), ['no-claim']);
  const bad = judgeEntry(facts({ claims: [claim(1, 'whim')], cases: [kase(9001, 1)], run: runOf([9001]) }));
  assert.equal(bad.verdict, 'FAIL');
  assert.deepEqual(kinds(bad), ['unknown-source']);
  const notValid = [
    {}, { claims: 'x' }, { cases: null }, { claims: [{ source: 'intent' }] },
    { change: undefined }, { start: '' }, { accepted: ['claim/1'] }, { accepted: { schema: 'x', entries: [] } },
    { accepted: { schema: 'kaal-controls/accepted-red@1', entries: 'x' } },
  ];
  for (const o of notValid) {
    const r = judgeEntry(facts(o));
    assert.equal(r.verdict, 'UNKNOWN', JSON.stringify(o));
    assert.ok(r.message.length > 0, 'no cause');
  }
  // the start cannot be examined, or the run is not a complete Testing run: UNKNOWN naming the cause, never a pass
  const w = { claims: [claim(1)], cases: [kase(9001, 1)] };
  const runs = [
    undefined, null, 'red', { case: 'change/T9001', change: CHANGE, start: START, result: 'red' },
    runOf([9001], { schema: 'x' }), runOf([9001], { examined: undefined }), runOf([9001], { examined: '' }),
    runOf([9001], { complete: false }), runOf([9001], { complete: undefined }), runOf([9001], { outcomes: 'red' }), runOf([]),
  ];
  for (const r0 of runs) {
    const r = judgeEntry(facts({ ...w, run: r0 }));
    assert.equal(r.verdict, 'UNKNOWN', JSON.stringify(r0));
    assert.ok(r.message.length > 0, 'no cause');
  }
  assert.match(judgeEntry(facts({ ...w, run: runOf([]) })).message, /T9001/, 'the Case without an outcome is not named');
  assert.equal(judgeEntry().verdict, 'UNKNOWN');
}
test(id, () => run());
