// Case controls/T2297 tests: controls/F306
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2297';
export const tests = ['controls/F306'];
export const title = 'the Skill guides a consumer Agent in references/ledger.md, reached from adapter.md: what the supplier provides, what the consumer configures, that the format is the container only, judging, preventive guarantees and idempotent recording kept apart, UNKNOWN never authorizes, and that Controls reads and never records (the recordOnce of Hosting records), and one worked example composing a check on the Work with judgeRunLedger, with no platform named';
export function run() {
  const guide = join(pkg, 'skills/kaal-controls/references/ledger.md');
  assert.ok(existsSync(guide), 'references/ledger.md is absent');
  const t = readFileSync(guide, 'utf8');
  assert.match(readFileSync(join(pkg, 'skills/kaal-controls/references/adapter.md'), 'utf8'), /`ledger\.md`/, 'adapter.md does not point to ledger.md');
  for (const x of ['judgeRunLedger', 'parseLedger', 'formatReport', 'job.mjs']) assert.ok(t.includes(x), `missing: ${x}`);
  assert.match(t, /What the supplier provides/); assert.match(t, /What the consumer configures/); assert.match(t, /Worked example/);
  for (const x of [/Job Definition/, /Work/, /parameters/, /policy/i, /authorization/i, /where (its|the) (Reports|ledger)/i]) assert.match(t, x);
  assert.match(t, /does not reinvent|never reinvent/i); assert.match(t, /container only|only the container/i);
  assert.match(t, /detective/); assert.match(t, /idempotency key/); assert.match(t, /Hosting/); assert.match(t, /does not by itself prevent duplicate execution or effects/); assert.match(t, /Three things/); assert.match(t, /none guarantees another/i); assert.match(t, /recordOnce/); assert.match(t, /reads, never records|never records/); assert.match(t, /one file per/);
  assert.match(t, /UNKNOWN never authorizes/); assert.match(t, /never read as an empty one/);
  assert.equal(t.match(/github|gitlab|pull.?request|slack|teams|jira/i), null, 'the guide names a platform');
}
