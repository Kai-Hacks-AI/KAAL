// Case controls/T2134 tests: controls/F282
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2134';
export const tests = ['controls/F282'];
export const title = 'the Skill guides a consumer Agent in references/approve.md, reached from adapter.md: what the library does not do, the five Controls each with the risk it guards, what the Actor stitches, the outcomes, the Actor Strategy, Job Definition, Job Run and Job Report model, equivalence including the Job Definition, the reusable Control that an equivalent Run has already completed and the shared library with its assisting scripts, UNKNOWN and an unreliable record never authorizing, and a checklist, with no platform named';
export function run() {
  const guide = join(pkg, 'skills/kaal-controls/references/approve.md');
  assert.ok(existsSync(guide), 'references/approve.md is absent');
  const t = readFileSync(guide, 'utf8');
  assert.match(readFileSync(join(pkg, 'skills/kaal-controls/references/adapter.md'), 'utf8'), /`approve\.md`/, 'adapter.md does not point to approve.md');
  for (const m of ['Shaped', 'Compliant', 'Entitled', 'Bound', 'Standing']) assert.match(t, new RegExp(`\\*\\*${m}\\*\\*`), `${m} is not a named Control`);
  for (const risk of [/unidentified or incomplete proposal/, /consent to Work that breaks the criteria/, /consent by someone not entitled/, /approval of something other than what was judged, or recorded twice/, /stale approval carried to a changed revision/]) assert.match(t, risk, `a risk is not named: ${risk}`);
  assert.match(t, /verification/i); assert.match(t, /validation/i);
  assert.match(t, /candidate/i);
  assert.match(t, /independence from the author is a consumer policy/i);
  assert.match(t, /fresh authorization/i); assert.match(t, /new generation/i); assert.match(t, /consumer Controls (establish|must establish)[^.]*generation/i); assert.match(t, /refuse[^.]*predat/i); assert.match(t, /preventive/i); assert.match(t, /detective/i); assert.match(t, /recording once/i);
  assert.match(t, /Actor Strategy/); assert.match(t, /Job Runs?/); assert.match(t, /Job Reports?/);
  assert.match(t, /equivalent Run has already completed/); assert.match(t, /different Job Definitions are different Runs/i);
  assert.match(t, /Actor does not judge the ledger/i); assert.match(t, /job\.mjs/); assert.match(t, /assisting scripts/i);
  assert.doesNotMatch(t, /\bAct strateg/i, 'the guide says Act strategy; it is the Actor Strategy');
  assert.match(t, /UNKNOWN never authorizes/);
  assert.match(t, /never read as an empty one/);
  assert.match(t, /Approve has no prerequisite on what the approval later enables/);
  assert.match(t, /Not yet approved is not UNKNOWN/);
  for (const o of ['never approved', 'standing', 'superseded', 'withdrawn']) assert.ok(t.includes(o), `outcome missing: ${o}`);
  for (const s of ['bind the Work and its revision', 'record the approval once', 'link the approval to the revision']) assert.ok(t.includes(s), `stitch missing: ${s}`);
  assert.match(t, /Checklist for the Agent/);
  assert.equal(t.match(/github|gitlab|pull.?request|slack|teams|jira/i), null, 'the guide names a platform');
}
