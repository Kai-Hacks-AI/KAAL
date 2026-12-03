// Case engineering/T2312 tests: engineering/F281
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const FILE = join(repo, 'engineering/14-operations/jobs/definitions.json');
const load = () => { assert.ok(existsSync(FILE), 'engineering/14-operations/jobs/definitions.json does not exist'); const j = JSON.parse(readFileSync(FILE, 'utf8')); assert.equal(j.schema, 'kaal-engineering/job-definitions@1'); return j.definitions; };

export const id = 'engineering/T2312';
export const tests = ['engineering/F281'];
export const title = 'every authorization composition names Controls\' ledger judgement and its own verdict sources, and none names another Actor\'s Definition';
export async function run() {
  const defs = load();
  const ids = new Set(defs.map((d) => d.id));
  for (const d of defs) {
    assert.ok(Array.isArray(d.authorization?.verdicts) && d.authorization.verdicts.length >= 2, `${d.actor}: composes at least two verdicts`);
    assert.ok(d.authorization.verdicts.includes('controls/CTL7'), `${d.actor}: includes the supplied ledger judgement`);
    for (const v of d.authorization.verdicts) assert.ok(!ids.has(v) || v === d.id, `${d.actor} names another Actor's Definition ${v}`);
  }
}
