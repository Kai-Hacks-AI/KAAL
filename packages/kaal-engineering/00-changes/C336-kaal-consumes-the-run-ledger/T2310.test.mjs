// Case engineering/T2310 tests: engineering/F281
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const FILE = join(repo, 'engineering/14-operations/jobs/definitions.json');
const load = () => { assert.ok(existsSync(FILE), 'engineering/14-operations/jobs/definitions.json does not exist'); const j = JSON.parse(readFileSync(FILE, 'utf8')); assert.equal(j.schema, 'kaal-engineering/job-definitions@1'); return j.definitions; };

export const id = 'engineering/T2310';
export const tests = ['engineering/F281'];
export const title = 'every AID Actor has at least one Job Definition, each with a Template reference, a one-report-file-per-key ledger under its own folder, an equivalence naming Work, parameters and generation, and a policy with targets, retry and duplicate effects';
export async function run() {
  const defs = load();
  const actors = new Set(defs.map((d) => d.actor));
  for (const a of ['approve', 'dispatch', 'inspect']) assert.ok(actors.has(a), `${a}: at least one Definition`);
  for (const d of defs) {
    assert.ok(['approve', 'dispatch', 'inspect'].includes(d.actor), `${d.actor}: an AID Actor`);
    assert.ok(d.id && d.revision, `${d.actor}: identity and revision`);
    assert.ok(d.template?.id && d.template?.revision && d.template?.source, `${d.id}: a Template reference with id, revision and source`);
    assert.equal(d.ledger?.layout, 'one-report-file-per-key', `${d.id}: one Report file per key`);
    assert.ok(typeof d.ledger?.dir === 'string' && d.ledger.dir.startsWith(`engineering/14-operations/jobs/ledgers/${d.id.split('/').pop()}/`) , `${d.id}: the ledger folder is the Definition's own, owned by KAAL`);
    assert.ok(d.equivalence && d.equivalence.work === true && Array.isArray(d.equivalence.parameters) && d.equivalence.parameters.includes('generation'), `${d.id}: equivalence names the Work, parameters and the generation`);
    assert.ok(Array.isArray(d.policy?.targets) && d.policy.retry && d.policy.duplicateEffects, `${d.id}: policy holds targets, retry and duplicate effects`);
  }
}
