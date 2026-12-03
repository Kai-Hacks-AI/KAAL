// Case engineering/T2311 tests: engineering/F281
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const FILE = join(repo, 'engineering/14-operations/jobs/definitions.json');
const load = () => { assert.ok(existsSync(FILE), 'engineering/14-operations/jobs/definitions.json does not exist'); const j = JSON.parse(readFileSync(FILE, 'utf8')); assert.equal(j.schema, 'kaal-engineering/job-definitions@1'); return j.definitions; };

import { readdirSync, statSync } from 'node:fs';
const walk = (d) => readdirSync(d).flatMap((n) => { if (n === 'node_modules' || n === '.git') return []; const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
export const id = 'engineering/T2311';
export const tests = ['engineering/F281'];
export const title = 'every Job Definition scopes its verdict to the Reports supplied, reads an unreadable ledger as UNKNOWN and records idempotently through Hosting without claiming duplicate-execution prevention, and Engineering defines no ledger judgement, parser or formatter of its own';
export async function run() {
  for (const d of load()) {
    assert.equal(d.verdictScope, 'reports-supplied', `${d.actor}: the verdict covers only the Reports supplied`);
    assert.equal(d.onUnreadableLedger, 'unknown', `${d.actor}: an unreadable ledger is UNKNOWN, never empty`);
    assert.equal(d.record?.through, 'hosting', `${d.actor}: recording goes through Hosting`);
    assert.equal(d.record?.idempotent, true, `${d.actor}: Report recording is idempotent`);
    assert.ok(!d.record?.preventsDuplicateExecution, `${d.actor}: recording does not claim to prevent duplicate execution`);
  }
  const own = [...walk(join(repo, 'engineering')), ...walk(join(repo, 'packages/kaal-engineering'))].filter((f) => /\.mjs$/.test(f) && !/T\d+\.(test|red)\.mjs$/.test(f)).filter((f) => /export (async )?function (judgeRunLedger|parseLedger|formatReport)\b/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(own, [], 'the ledger judgement and format are supplied by Controls');
}
