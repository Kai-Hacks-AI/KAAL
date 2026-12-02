// Case controls/T2145 tests: controls/F286
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2145';
export const tests = ['controls/F286'];
export const title = 'A239 states the Job and Job Report contract once: work is the subject, the job the assignment, the report the result; the flow, the identity, the idempotence per identical Job, the reliable ledger and UNKNOWN, what each strategy means by Job and Report, and that the actor hides no judgement';
export function run() {
  const text = readFileSync(join(pkg, '03-architecture/A239-aid-actor-common-contract/A239.md'), 'utf8');
  const m = /```json relations\n([\s\S]*?)\n```/.exec(text);
  assert.ok(m, 'A239 has no relations record');
  const r = JSON.parse(m[1]);
  assert.equal(r.contract, 'aid-actor-common'); assert.equal(r.owner, 'controls'); assert.deepEqual(r.actors, ['approver', 'inspector', 'dispatcher']);
  assert.deepEqual(Object.keys(r.terms), ['work', 'job', 'job-report', 'job-definition']);
  const mo = r.model;
  assert.deepEqual(mo.layers, ['strategy', 'job-definition', 'job', 'job-report']);
  assert.deepEqual(mo.strategy, { is: 'reusable-template', holds: ['workflow', 'expected-control-set'], owner: 'controls' });
  assert.deepEqual(mo['job-definition'], { is: 'consumers-composition-of-the-template', holds: ['concrete-atomic-controls', 'verdict-composition', 'policy'], owner: 'consumer' });
  assert.deepEqual(mo.job, { is: 'instantiation-of-a-job-definition', holds: ['work', 'parameters'] });
  assert.deepEqual(mo['job-report'], { is: 'result-of-the-performed-job', holds: ['verdicts', 'actions', 'evidence', 'outcome'] });
  assert.deepEqual(mo.performer, ['human', 'agent', 'program']);
  assert.equal(mo['composition-belongs-to'], 'job-definition'); assert.equal(mo['actor-invents-composition'], false); assert.equal(mo['composition-duplicated-per-job'], false); assert.equal(mo.schema, 'not-fixed');
  assert.deepEqual(r.job, { work: ['id', 'immutable-revision'], parameters: 'opaque-text' });
  assert.deepEqual(r['job-report'], { job: true, outcome: ['complete', 'incomplete'], 'acted-on': 'revision-actually-acted-on', evidence: 'required-when-complete', carries: ['verdicts', 'actions', 'evidence', 'outcome'] });
  assert.deepEqual(r.flow, ['compose-job-definition', 'instantiate-job', 'consume-atomic-control-judgements', 'perform-authorized-job', 'return-job-report']);
  assert.equal(r.consumes, 'atomic-control-judgements-bound-to-the-job'); assert.equal(r['hides-judgement'], false);
  assert.equal(r.identity, 'work-id-revision-and-parameters');
  assert.deepEqual(r.idempotence, { per: 'identical-job-and-parameters', 'complete-identical-job': 'not-repeated', 'incomplete-job': 'may-retry', 'changed-parameters': 'another-job', 'another-revision': 'another-job', 'several-jobs-per-revision': true, requirements: 'consumer-determines' });
  assert.deepEqual(r.ledger, { unreliable: 'unknown', 'reading-unreliable-as-empty': false, 'report-for-another-revision': 'unknown', 'not-yet-reported': 'known' });
  assert.equal(r.unknown, 'never-authorizes');
  assert.deepEqual(r.states, ['none', 'complete', 'incomplete', 'other-job', 'superseded', 'unknown']);
  assert.deepEqual(Object.keys(r.meaning), ['approver', 'inspector', 'dispatcher']);
  for (const a of Object.values(r.meaning)) { assert.ok(a.job && a.report, 'a strategy does not say what its Job and Report mean'); }
  assert.deepEqual(r.boundaries, { judges: 'controls', acts: 'actor', mechanics: 'hosting', supplies: 'consumer' });
  assert.equal(JSON.stringify(r).match(/github|gitlab|pull-request|check-run|promotion|sync|collector|slack/i), null, 'the record names a platform or a KAAL object');
}
