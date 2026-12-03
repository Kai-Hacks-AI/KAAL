// Case controls/T2325 tests: controls/F313
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2325';
export const tests = ['controls/F313'];
export const title = 'the Skill guides a consumer Agent in references/templates.md, reached from adapter.md: how the Template contract extends job.md, what the Actor supplies and what the consumer configures, many Definitions per Actor with one initial a starting scope, no redefinition of the service, conformance as a detective judgement with UNKNOWN for missing evidence, and the Run unchanged, with no platform named';
export function run() {
  const guide = join(pkg, 'skills/kaal-controls/references/templates.md');
  assert.ok(existsSync(guide), 'references/templates.md is absent');
  const t = readFileSync(guide, 'utf8');
  assert.match(readFileSync(join(pkg, 'skills/kaal-controls/references/adapter.md'), 'utf8'), /`templates\.md`/, 'adapter.md does not point to templates.md');
  for (const x of ['job.md', 'judgeDefinitionConformance', 'validTemplate', 'validDefinition', 'Job Template', 'Job Definition']) assert.ok(t.includes(x), `missing: ${x}`);
  assert.match(t, /What the Actor supplies/); assert.match(t, /What the consumer configures/);
  assert.match(t, /permitted configuration/); assert.match(t, /permitted variation/);
  assert.match(t, /starting scope/); assert.match(t, /does not redefine/i); assert.match(t, /many Definitions|several Definitions/i);
  assert.match(t, /arbitrary identifier is not suitable/); assert.match(t, /semantic/i); assert.match(t, /suitable Control/); assert.match(t, /declaration/); assert.match(t, /never from labels/); assert.match(t, /suitability evidence/); assert.match(t, /detective/); assert.match(t, /UNKNOWN never authorizes/); assert.match(t, /never PASS/);
  assert.match(t, /identity and immutable revision/); assert.match(t, /equivalence/i);
  assert.equal(t.match(/github|gitlab|pull.?request|slack|teams|jira/i), null, 'the guide names a platform');
}
