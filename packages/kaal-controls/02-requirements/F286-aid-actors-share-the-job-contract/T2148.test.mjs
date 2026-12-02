// Case controls/T2148 tests: controls/F286
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2148';
export const tests = ['controls/F286'];
export const title = 'the Skill guides a consumer Agent in references/job.md, reached from adapter.md: what a Job and a Job Report are, what the consumer provides, that the Actor adds only the performing, identical and changed Jobs, the reliable ledger and UNKNOWN, and a checklist, with no platform named';
export function run() {
  const guide = join(pkg, 'skills/kaal-controls/references/job.md');
  assert.ok(existsSync(guide), 'references/job.md is absent');
  const t = readFileSync(guide, 'utf8');
  assert.match(readFileSync(join(pkg, 'skills/kaal-controls/references/adapter.md'), 'utf8'), /`job\.md`/, 'adapter.md does not point to job.md');
  for (const x of ['Work is the subject', 'the Job is the assignment', 'the Job Report is the result']) assert.ok(t.includes(x), `missing: ${x}`);
  assert.match(t, /per identical Job and its parameters/); assert.match(t, /not repeated/); assert.match(t, /may retry/); assert.match(t, /changed parameters/);
  assert.match(t, /several Jobs may act on the same revision/i);
  assert.match(t, /UNKNOWN never authorizes/); assert.match(t, /never read as an empty one/); assert.match(t, /Not yet reported is not UNKNOWN/);
  assert.match(t, /adds no judgement/i); assert.match(t, /atomic Control/);
  assert.match(t, /consumer determines/i); assert.match(t, /bound to the revision actually acted on/);
  assert.match(t, /Job Definition/); assert.match(t, /composition belongs to the Job Definition/i);
  assert.match(t, /Checklist for the Agent/);
  assert.equal(t.match(/github|gitlab|pull.?request|slack|teams|jira/i), null, 'the guide names a platform');
}
