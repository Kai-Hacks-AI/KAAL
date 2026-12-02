// Case controls/T2142 tests: controls/F285
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2142';
export const tests = ['controls/F285'];
export const title = 'the Skill guides a consumer Agent in references/inspect.md, reached from adapter.md: what the library does not do, the five Controls each with the risk it guards, what the Actor stitches, the outcomes, the Actor Strategy, Job Definition, Job Run and Job Report model, equivalence including the Job Definition, the reusable Control that an equivalent Run has already completed and the shared library with its assisting scripts, UNKNOWN and an unreliable record never authorizing, and a checklist, with no platform named';
export function run() {
  const guide = join(pkg, 'skills/kaal-controls/references/inspect.md');
  assert.ok(existsSync(guide), 'references/inspect.md is absent');
  const t = readFileSync(guide, 'utf8');
  assert.match(readFileSync(join(pkg, 'skills/kaal-controls/references/adapter.md'), 'utf8'), /`inspect\.md`/, 'adapter.md does not point to inspect.md');
  for (const m of ['Scoped', 'Entitled', 'Observed', 'Recorded', 'Current']) assert.match(t, new RegExp(`\\*\\*${m}\\*\\*`), `${m} is not a named Control`);
  for (const risk of [/inspection of an unidentified or unbounded scope/, /inspection by someone not entitled/, /findings without evidence from the inspected revision/, /findings lost, duplicated or not bound to what was inspected/, /stale findings read as current/]) assert.match(t, risk, `a risk is not named: ${risk}`);
  assert.match(t, /verification/i); assert.match(t, /validation/i);
  assert.match(t, /candidate/i);
  assert.match(t, /Job Definition/); assert.match(t, /composition belongs to the Job Definition/i);
  assert.match(t, /Actor Strategy/); assert.match(t, /preventive/i); assert.match(t, /detective/i); assert.match(t, /recording once/i); assert.match(t, /incomplete[^.]*retry/i); assert.match(t, /Job Runs?/); assert.match(t, /Job Reports?/);
  assert.match(t, /equivalent Run has already completed/); assert.match(t, /different Job Definitions are different Runs/i);
  assert.match(t, /Actor does not judge the ledger/i); assert.match(t, /job\.mjs/); assert.match(t, /assisting scripts/i);
  assert.match(t, /several .*Runs may inspect the same revision/i);
  assert.match(t, /bound to the revision actually inspected/);
  assert.match(t, /consumer determines the inspection requirements/i);
  assert.match(t, /does not grant consent/i);
  assert.match(t, /independence from the author is a consumer policy/i);
  assert.match(t, /UNKNOWN never authorizes/);
  assert.match(t, /never read as an empty one/);
  assert.doesNotMatch(t, /\bAct strateg/i, 'the guide says Act strategy; it is the Actor Strategy');
  assert.match(t, /Inspect has no prerequisite on what the findings later enable/);
  assert.match(t, /Not yet inspected is not UNKNOWN/);
  for (const o of ['never inspected', 'inspected', 'incomplete', 'other run', 'superseded']) assert.ok(t.includes(o), `outcome missing: ${o}`);
  for (const s of ['bind the Work, its revision and the parameters', 'record the Job Report once', 'link the findings to the revision']) assert.ok(t.includes(s), `stitch missing: ${s}`);
  assert.match(t, /Checklist for the Agent/);
  assert.equal(t.match(/github|gitlab|pull.?request|slack|teams|jira/i), null, 'the guide names a platform');
}
