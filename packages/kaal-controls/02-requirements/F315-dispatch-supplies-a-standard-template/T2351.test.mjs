// Case controls/T2351 tests: controls/F315
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2351';
export const tests = ['controls/F315'];
export const title = 'the Dispatch guide keeps its present text and says how Dispatch sits on the common Job model: the handover as a Run, decideDispatchRun, allPassRun, the reusable ledger Control, the standard Template with its roles, the three guarantees apart, that the existing decideDispatch remains until retired, and pointers to job.md, ledger.md and templates.md, with no platform named';
export function run() {
  const t = readFileSync(join(pkg, 'skills/kaal-controls/references/dispatch.md'), 'utf8');
  assert.match(t, /Dispatch Work is the first Actor strategy/); assert.match(t, /neither authorizes nor executes/); assert.match(t, /RAISE/);
  for (const x of ['runForHandover', 'decideDispatchRun', 'allPassRun', 'dispatchTemplate', 'judgeRunLedger', '`job.md`', '`ledger.md`', '`templates.md`', 'Job Run', 'Job Definition', 'Job Report']) assert.ok(t.includes(x), `missing: ${x}`);
  assert.match(t, /On the common Job model/); assert.match(t, /the ledger judgement is not Dispatch's/i);
  assert.match(t, /Three things, none guaranteeing another/); assert.match(t, /does not by itself prevent duplicate execution or effects/);
  assert.match(t, /decideDispatch` remains until/); assert.match(t, /sequencing, priority and capacity/); assert.match(t, /UNKNOWN never authorizes/);
  assert.equal(t.match(/github|gitlab|pull.?request|slack|teams|jira/i), null, 'the guide names a platform');
}
