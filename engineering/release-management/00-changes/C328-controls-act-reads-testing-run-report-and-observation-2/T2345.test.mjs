// Case release/T2345 tests: release/C328. A schema that contradicts the evidence is UNKNOWN; observation@2 never gets the weaker legacy reading.
import assert from 'node:assert/strict';
import { observationOf } from '../../05-src/phase/lib/cases-green.mjs';
export const id = 'release/T2345';
export const tests = ['release/C328'];
export const title = 'a record naming observation@1 that holds observation@2 facts, or naming @2 without them, is no evidence; genuine @1 still reads and an unnamed record is no evidence';
export async function run() {
  const base = { revision: 'r1', expectedRevision: 'r1', catalog: { complete: true } };
  const observed = { 'release/T1': 'GREEN' };
  const v2facts = { intact: true, integrity: [], execution: { requested: ['a'], ran: ['a'], complete: true, problems: [] } };
  const one = 'kaal-testing/observation@1', two = 'kaal-testing/observation@2';
  assert.ok(observationOf({ schema: one, observed, evidence: { ...base, ...v2facts } }).reason, 'naming @1 while holding every @2 fact is a contradiction: no evidence, never the weaker legacy reading');
  for (const [k, v] of [['intact', true], ['integrity', []], ['execution', { ran: ['a'] }]]) {
    const r = observationOf({ schema: one, observed, evidence: { ...base, [k]: v } });
    assert.ok(r.reason && !r.observed, `naming @1 while holding the @2 fact ${k} is no evidence`);
  }
  assert.ok(observationOf({ schema: two, observed, evidence: base }).reason, 'naming @2 without its facts is no evidence');
  assert.deepEqual(observationOf({ schema: one, observed, evidence: { ...base, execution: { complete: true } } }), { observed }, 'genuine observation@1 still reads');
  assert.ok(observationOf({ observed, evidence: base }).reason, 'no schema, no @2 fact is no evidence too: there is no legacy reading of an unnamed record');
  assert.ok(observationOf({ observed, evidence: { ...base, ...v2facts } }).reason, 'no schema with @2 facts is no evidence: the schema must be explicit');
}
