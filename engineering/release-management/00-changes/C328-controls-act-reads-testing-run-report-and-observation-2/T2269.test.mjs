// Case release/T2269 tests: release/C328. In observation@2 execution is only execution: it never stands for integrity, and RED is evidence.
import assert from 'node:assert/strict';
import { observationOf } from '../../05-src/phase/lib/cases-green.mjs';
export const id = 'release/T2269';
export const tests = ['release/C328'];
export const title = 'a complete execution with intact false is no evidence, a RED run of an intact record is a verdict, and an unfinished execution leaves a RED standing but no PASS';
export async function run() {
  const base = { revision: 'r1', expectedRevision: 'r1', catalog: { complete: true } };
  const red = { 'release/T1': 'RED', 'release/T2': 'GREEN' };
  const notIntact = observationOf({ observed: red, evidence: { ...base, intact: false, execution: { complete: true } } });
  assert.ok(notIntact.reason && !notIntact.observed, 'a complete execution does not make a record that is not intact usable: nothing may be read, a RED included');
  assert.deepEqual(observationOf({ observed: red, evidence: { ...base, intact: true, execution: { complete: true } } }), { observed: red }, 'RED with complete execution of an intact record stands as a verdict about the Cases');
  const unfinished = observationOf({ observed: red, evidence: { ...base, intact: true, execution: { complete: false } } });
  assert.deepEqual(unfinished.observed, red, 'a RED still stands when the execution did not finish');
  assert.ok(unfinished.incomplete && /execution did not finish/.test(unfinished.incomplete), 'but no PASS may rest on it: the record says incomplete');
  const both = observationOf({ observed: red, evidence: { ...base, catalog: { complete: false, findings: [{ kind: 'x' }] }, intact: true, execution: { complete: false } } });
  assert.ok(/catalog of Cases is not complete/.test(both.incomplete) && /execution did not finish/.test(both.incomplete), 'both reasons are named');
}
