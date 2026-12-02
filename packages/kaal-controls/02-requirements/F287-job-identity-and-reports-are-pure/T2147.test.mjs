// Case controls/T2147 tests: controls/F287
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2147';
export const tests = ['controls/F287'];
export const title = 'a Job Report is valid only with evidence and the revision actually acted on when complete; a ledger with any invalid entry is unreliable; and jobState tells none, complete, incomplete, other-job, superseded and unknown, never reading an unreliable ledger as empty';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/job.mjs');
  assert.ok(existsSync(file), 'job.mjs is absent');
  const m = await import(pathToFileURL(file).href);
  const { validReport, reportsReliable, jobState } = m;
  const job = (id = 'w1', revision = 'r2', parameters = 'p') => ({ work: { id, revision }, parameters });
  const J = job();
  const c = (j = J, extra = {}) => ({ job: j, outcome: 'complete', actedOn: j.work.revision, evidence: 'receipt-1', ...extra });
  const i = (j = J, extra = {}) => ({ job: j, outcome: 'incomplete', ...extra });
  assert.equal(validReport(c()), true); assert.equal(validReport(i()), true); assert.equal(validReport(i(J, { actedOn: 'r2' })), true);
  for (const bad of [null, undefined, 'x', {}, { job: J }, c(J, { outcome: 'maybe' }), c(J, { actedOn: undefined }), c(J, { actedOn: 'r3' }), c(J, { evidence: undefined }), c(J, { evidence: '' }), i(J, { actedOn: 'r3' }), c({ work: { id: '', revision: 'r2' }, parameters: '' }), c({ work: J.work })]) assert.equal(validReport(bad), false, JSON.stringify(bad));
  assert.equal(reportsReliable([]), true); assert.equal(reportsReliable([c(), i(job('w9'))]), true);
  for (const bad of [undefined, null, 'none', {}, 3, [null], [c(), {}], [{}, c()], [c(J, { actedOn: 'r3' })]]) assert.equal(reportsReliable(bad), false, JSON.stringify(bad));
  const s = (reports, j = J) => jobState({ job: j, reports });
  assert.equal(s([]), 'none'); assert.equal(s([c(job('w9'))]), 'none');
  assert.equal(s([c()]), 'complete'); assert.equal(s([i()]), 'incomplete'); assert.equal(s([i(), c()]), 'complete');
  assert.equal(s([c(job('w1', 'r2', 'q'))]), 'other-job', 'a report under other parameters is another Job');
  assert.equal(s([c(job('w1', 'r1'))]), 'superseded', 'a report of an earlier revision is not a report of this one');
  assert.equal(s([c(job('w1', 'r1')), i()]), 'incomplete'); assert.equal(s([c(job('w1', 'r1')), c(job('w1', 'r2', 'q'))]), 'other-job');
  for (const bad of [undefined, null, 'x', {}, [null], [c(), {}], [c(J, { actedOn: 'r3' })]]) assert.equal(s(bad), 'unknown', JSON.stringify(bad));
  for (const j of [undefined, null, {}, job('', 'r2'), { work: J.work }]) assert.equal(jobState({ job: j, reports: [] }), 'unknown');
  for (const reports of [[i(), i(job('w1', 'r2', 'q'))], [c(), i()], [c(job('w1', 'r1')), c(job('w9'))], [c(job('w1', 'r2', 'q')), i(job('w9'))], []]) {
    const before = JSON.stringify([J, reports]); jobState({ job: J, reports }); reportsReliable(reports); assert.equal(JSON.stringify([J, reports]), before, 'an input was changed');
  }
}
