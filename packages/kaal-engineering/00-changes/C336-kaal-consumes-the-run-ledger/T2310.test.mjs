// Case engineering/T2310 tests: engineering/F281
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const FILE = join(repo, 'engineering/14-operations/jobs/definitions.json');
const load = () => { assert.ok(existsSync(FILE), 'engineering/14-operations/jobs/definitions.json does not exist'); const j = JSON.parse(readFileSync(FILE, 'utf8')); assert.equal(j.schema, 'kaal-engineering/job-definitions@1'); return j.definitions; };

export const id = 'engineering/T2310';
export const tests = ['engineering/F281'];
export const title = 'there is exactly one Job Definition per AID Actor, each with identity, revision, a ledger path under the jobs ledgers folder, an equivalence naming Work, parameters and generation, and a targets policy';
export async function run() {
  const defs = load();
  assert.deepEqual(defs.map((d) => d.actor).sort(), ['approve', 'dispatch', 'inspect'], 'one Definition per AID Actor');
  for (const d of defs) {
    assert.ok(d.id && d.revision, `${d.actor}: identity and revision`);
    assert.ok(typeof d.ledger === 'string' && d.ledger.startsWith('engineering/14-operations/jobs/ledgers/'), `${d.actor}: the ledger lives under the jobs ledgers folder`);
    assert.ok(d.equivalence && d.equivalence.work === true && Array.isArray(d.equivalence.parameters) && d.equivalence.parameters.includes('generation'), `${d.actor}: equivalence names the Work, parameters and the generation`);
    assert.ok(Array.isArray(d.policy?.targets), `${d.actor}: a targets policy`);
  }
}
