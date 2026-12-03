// Case release/T2267 tests: release/C328. The assembler hands Testing's observation@2 on unchanged when the report is well formed, and says so when it is not.
import assert from 'node:assert/strict';
import { assemble } from '../../05-src/phase/assemble-observation.mjs';
import { observationOf } from '../../05-src/phase/lib/cases-green.mjs';
export const id = 'release/T2267';
export const tests = ['release/C328'];
export const title = 'the assembler returns a well-formed observation@2 unchanged (execution and intact kept), and an observation that is not intact is read as no evidence';
export async function run() {
  const report = { execution: { files: ['a.test.mjs'], complete: true }, tests: [{ file: 'a.test.mjs', name: 'one' }] };
  const evidence = { revision: 'r1', expectedRevision: 'r1', catalog: { complete: true }, execution: { requested: ['a.test.mjs'], ran: ['a.test.mjs'], complete: true, problems: [] }, intact: true, integrity: [] };
  const observed = { 'release/T1': 'RED' };
  const out = assemble({ observed, evidence, report, asked: ['a.test.mjs'] });
  assert.deepEqual(out, { schema: 'kaal-testing/observation@2', observed, evidence }, 'a well-formed observation@2 is handed on unchanged and its schema is carried (stamped from its @2 facts: the schema-less path never turns it into @1)');
  assert.equal(assemble({ observed, evidence: { revision: 'r1', expectedRevision: 'r1', catalog: { complete: true } }, report, asked: ['a.test.mjs'] }).schema, 'kaal-testing/observation@1', 'a record with no @2 fact is stamped observation@1 explicitly, the legacy producer\'s');
  assert.equal(assemble({ observed, evidence: { revision: 'r1', expectedRevision: 'r1', catalog: { complete: true } }, report, asked: ['a.test.mjs'], schema: 'kaal-testing/observation@2' }).schema, 'kaal-testing/observation@2', 'an explicit schema wins');
  const stripped = observationOf(assemble({ observed, evidence: { revision: 'r1', expectedRevision: 'r1', catalog: { complete: true }, execution: { requested: ['a.test.mjs'], ran: ['a.test.mjs'], complete: true, problems: [] } }, report, asked: ['a.test.mjs'] }));
  assert.ok(stripped.reason && !stripped.observed, 'an @2 record that lost its integrity facts is no evidence, whatever the schema path');
  assert.deepEqual(observationOf(out), { observed }, 'RED execution with an intact record is a verdict about the Cases, not an absence of evidence');
  const bad = assemble({ observed, evidence: { ...evidence, intact: false, integrity: [{ kind: 'missing-file' }] }, report, asked: ['a.test.mjs'] });
  const seen = observationOf(bad);
  assert.ok(seen.reason && !seen.observed, 'an observation that is not intact gives a reason and no observed map: UNKNOWN, a RED included');
  const broken = assemble({ observed, evidence, report: { execution: { files: [] }, tests: [] }, asked: ['a.test.mjs'] });
  assert.equal(broken.evidence.catalog.complete, false, 'a report that does not name the asked file makes the catalog incomplete');
}
