// Case release/T2268 tests: release/C328. The reader accepts both observation schemas until retirement and refuses any other.
import assert from 'node:assert/strict';
import { observationOf } from '../../05-src/phase/lib/cases-green.mjs';
export const id = 'release/T2268';
export const tests = ['release/C328'];
export const title = 'hold Act reads observation@1 and observation@2 alike, a file naming another schema is read as no evidence, and a file naming none is read as no evidence';
export async function run() {
  const evidence = { revision: 'r1', expectedRevision: 'r1', catalog: { complete: true } };
  const observed = { 'release/T1': 'GREEN' };
  assert.ok(observationOf({ observed, evidence }).reason, 'a file with no schema is no evidence: it cannot be read as any version (the assembler states the schema explicitly)');
  assert.deepEqual(observationOf({ schema: 'kaal-testing/observation@1', observed, evidence }), { observed }, 'observation@1 is read');
  assert.deepEqual(observationOf({ schema: 'kaal-testing/observation@2', observed, evidence: { ...evidence, intact: true, integrity: [], execution: { complete: true } } }), { observed }, 'observation@2 with explicit valid facts is read');
  assert.ok(observationOf({ schema: 'kaal-testing/observation@2', observed, evidence }).reason, 'observation@2 without its facts is not read: compatibility with @1 lends it nothing');
  const other = observationOf({ schema: 'kaal-testing/observation@3', observed, evidence });
  assert.ok(other.reason && !other.observed, 'an unknown schema is UNKNOWN, never read');
  assert.ok(observationOf(undefined).reason, 'no file is still not available');
}
