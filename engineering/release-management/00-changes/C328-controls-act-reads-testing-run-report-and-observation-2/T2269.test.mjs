// Case release/T2269 tests: release/C328. observation@2 supports no PASS without explicit valid facts; RED execution is still evidence.
import assert from 'node:assert/strict';
import { observationOf } from '../../05-src/phase/lib/cases-green.mjs';
export const id = 'release/T2269';
export const tests = ['release/C328'];
export const title = 'observation@2 needs intact true, an empty integrity list and complete execution for a PASS: missing or malformed facts are no evidence or no PASS, a RED stands, observation@1 reads as before';
export async function run() {
  const S = 'kaal-testing/observation@2';
  const base = { revision: 'r1', expectedRevision: 'r1', catalog: { complete: true } };
  const red = { 'release/T1': 'RED', 'release/T2': 'GREEN' };
  const good = { ...base, intact: true, integrity: [], execution: { complete: true } };
  assert.deepEqual(observationOf({ schema: S, observed: red, evidence: good }), { observed: red }, 'explicit valid facts: a RED stands as a verdict about the Cases and nothing is incomplete');
  for (const [name, ev] of [
    ['intact false', { ...good, intact: false }], ['intact missing', { ...good, intact: undefined }], ['intact malformed', { ...good, intact: 'true' }],
    ['integrity missing', { ...good, integrity: undefined }], ['integrity malformed', { ...good, integrity: 'none' }], ['integrity not empty', { ...good, integrity: [{ kind: 'missing-file' }] }],
  ]) {
    const r = observationOf({ schema: S, observed: red, evidence: ev });
    assert.ok(r.reason && !r.observed, `@2 with ${name} is no evidence, a RED included`);
  }
  for (const [name, x] of [['false', { complete: false }], ['missing', {}], ['malformed', { complete: 'yes' }], ['absent', undefined]]) {
    const r = observationOf({ schema: S, observed: red, evidence: { ...good, execution: x } });
    assert.deepEqual(r.observed, red, `a RED still stands when execution completeness is ${name}`);
    assert.ok(r.incomplete, `but no PASS may rest on it (completeness ${name})`);
  }
  const noSchema = observationOf({ observed: red, evidence: { ...base, execution: { requested: ['a'], ran: ['a'], complete: true, problems: [] } } });
  assert.ok(noSchema.reason, 'a schema-less record that shows @2 facts is read as @2: missing integrity is no evidence');
  assert.deepEqual(observationOf({ schema: 'kaal-testing/observation@1', observed: red, evidence: { ...base, execution: { complete: true } } }), { observed: red }, 'observation@1 reads as before: not made stricter');
  assert.ok(observationOf({ schema: 'kaal-testing/observation@1', observed: red, evidence: { ...base, intact: false } }).reason, 'observation@1 with intact false is still no evidence');
  assert.ok(observationOf({ schema: 'kaal-testing/observation@1', observed: red, evidence: { ...base, execution: { complete: false } } }).incomplete, 'observation@1 with execution false is still incomplete');
}
