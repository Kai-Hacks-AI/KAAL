// Case controls/T2116 tests: controls/F278
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2116';
export const tests = ['controls/F278'];
export const title = 'the Skill guides a consumer Agent in references/dispatch.md, reached from adapter.md: what the library does not do, the five Controls each with the risk it guards, what the Actor stitches, the four outcomes, UNKNOWN and an unreadable record never authorizing, and a checklist, with no platform named';
export function run() {
  const guide = join(pkg, 'skills/kaal-controls/references/dispatch.md');
  assert.ok(existsSync(guide), 'references/dispatch.md is absent');
  const t = readFileSync(guide, 'utf8');
  assert.match(readFileSync(join(pkg, 'skills/kaal-controls/references/adapter.md'), 'utf8'), /`dispatch\.md`/, 'adapter.md does not point to dispatch.md');
  for (const m of ['Ready', 'Accept', 'Insert', 'Stationary', 'Executed']) assert.match(t, new RegExp(`\\*\\*${m}\\*\\*`), `${m} is not a named Control`);
  for (const risk of [/incomplete Work/, /unauthorized movement/, /lost or duplicate handover/, /premature source removal/, /premature closure or re-dispatch/]) assert.match(t, risk, `a risk is not named: ${risk}`);
  assert.match(t, /verification/i); assert.match(t, /validation/i);
  assert.match(t, /candidate/i);
  assert.match(t, /UNKNOWN never authorizes/);
  assert.match(t, /never read as an empty one/);
  assert.match(t, /Dispatch has no prerequisite on the execution/);
  assert.match(t, /Not yet executed is not UNKNOWN/);
  for (const o of ['never dispatched', 'dispatched and open', 'executed', 'closed unsuccessfully']) assert.ok(t.includes(o), `outcome missing: ${o}`);
  for (const s of ['bind the handover', 'insert the approved Work once', 'hold the source', 'link the target item']) assert.ok(t.includes(s), `stitch missing: ${s}`);
  assert.match(t, /Checklist for the Agent/);
  assert.equal(t.match(/github|gitlab|pull.?request|slack|teams|jira/i), null, 'the guide names a platform');
  assert.ok(!/\.red\.mjs/.test(t));
}
