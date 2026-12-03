// Case controls/T2148 tests: controls/F286
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2148';
export const tests = ['controls/F286'];
export const title = 'the Skill guides a consumer Agent in references/job.md, reached from adapter.md: the five terms and who owns each, composing a Definition from a Template, what the Actor adds, Run identity and equivalence, the reliable ledger and UNKNOWN, and a checklist, with no platform named';
export function run() {
  const guide = join(pkg, 'skills/kaal-controls/references/job.md');
  assert.ok(existsSync(guide), 'references/job.md is absent');
  const t = readFileSync(guide, 'utf8');
  assert.match(readFileSync(join(pkg, 'skills/kaal-controls/references/adapter.md'), 'utf8'), /`job\.md`/, 'adapter.md does not point to job.md');
  for (const x of ['Job Template', 'Job Definition', 'Job Run', 'Job Report', 'Actor']) assert.ok(t.includes(x), `missing: ${x}`);
  assert.match(t, /composition belongs to the Job Definition/i); assert.match(t, /only a (Job )?Run is assigned/i);
  assert.match(t, /adds no judgement/i); assert.match(t, /independently reusable Control/i);
  assert.match(t, /equivalen/i); assert.match(t, /not repeated/); assert.match(t, /may retry/);
  assert.match(t, /UNKNOWN never authorizes/); assert.match(t, /never read as an empty one/); assert.match(t, /Not yet reported is not UNKNOWN/);
  assert.match(t, /bound to the revision actually acted on/); assert.match(t, /design principle/i);
  assert.match(t, /Checklist for the Agent/);
  assert.equal(t.match(/github|gitlab|pull.?request|slack|teams|jira/i), null, 'the guide names a platform');
}
