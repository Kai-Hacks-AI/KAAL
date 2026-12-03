// Case controls/T2346 tests: controls/F314
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2346';
export const tests = ['controls/F314'];
export const title = 'A251 states how Dispatch sits on the common Job model: the handover as a Run with its equivalence, the decision without a record of handovers, a named home for each safeguard, the standard Template with its roles and types, the three guarantees kept apart, the additive coexistence with the existing decision and the coordination with the Release adoption';
export function run() {
  const t = readFileSync(join(pkg, '03-architecture/A251-dispatch-on-the-common-job-model/A251.md'), 'utf8');
  for (const x of ['decideDispatchRun', 'allPassRun', 'dispatchTemplate', 'judgeRunLedger', 'CTL7', 'CTL8', 'controls/C302', 'controls/C303', 'controls/C333', 'controls/C340']) assert.ok(t.includes(x), `missing: ${x}`);
  assert.match(t, /neither authorizing nor executing/); assert.match(t, /Three guarantees, none guaranteeing another/); assert.match(t, /Controls reads and never records/);
  assert.match(t, /does not by itself prevent duplicate execution or effects/); assert.match(t, /additive/);
  const m = t.match(/```json relations\n([\s\S]*?)\n```/); assert.ok(m, 'no relations record');
  const r = JSON.parse(m[1]);
  for (const k of ['refused', 'unknown', 'stale', 'already-dispatched', 'unreadable-record']) assert.ok(typeof r.safeguards[k] === 'string' && r.safeguards[k] !== '', `no home for ${k}`);
  assert.equal(r.decision['reads-record'], false); assert.deepEqual(r.decision.causes, ['refused', 'unknown', 'stale']);
  assert.deepEqual(r.template.workflow, ['ready', 'accept', 'insert', 'stationary', 'executed']);
  assert.deepEqual(Object.keys(r.template.roles).sort(), ['accept', 'executed', 'insert', 'once', 'ready', 'stationary']);
  assert.equal(r.template.roles.accept.required, true); assert.equal(r.template.roles.once.required, true); assert.equal(r.template.roles.stationary.required, false);
  assert.equal(r.template.additional, true); assert.equal(r.guarantees['one-guarantees-another'], false); assert.equal(r.additive, true);
  assert.equal(r.guarantees['idempotent-report-recording']['prevents-duplicate-execution-or-effect'], false);
}
