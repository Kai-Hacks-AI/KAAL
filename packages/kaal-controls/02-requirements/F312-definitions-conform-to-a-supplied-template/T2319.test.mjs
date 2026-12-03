// Case controls/T2319 tests: controls/F312
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2319';
export const tests = ['controls/F312'];
export const title = 'A250 states the Template contract: the chain, the Actor as supplier of acceptable standard Templates with permitted configuration and variation, the consumer instantiating conforming Definitions (many per Actor, one initial a starting scope), no redefinition of the service, the detective conformance Control with UNKNOWN for missing evidence, and that the Run and its equivalence are unchanged';
export function run() {
  const t = readFileSync(join(pkg, '03-architecture/A250-standard-job-templates/A250.md'), 'utf8');
  for (const x of ['Supplier (the Actor)', 'Consumer', 'judgeDefinitionConformance', 'controls/CTL8', 'lib/template.mjs', 'job.md']) assert.ok(t.includes(x), `missing: ${x}`);
  assert.match(t, /acceptable standard Job Templates/); assert.match(t, /permitted configuration and the permitted variation/);
  assert.match(t, /many Definitions for one Actor/); assert.match(t, /starting scope, not an enduring limit/);
  assert.match(t, /does not redefine the supplier's service/); assert.match(t, /identity and immutable revision/);
  assert.match(t, /semantic, not merely structural/); assert.match(t, /not an arbitrary identifier/); assert.match(t, /suitability evidence/); assert.match(t, /UNKNOWN/); assert.match(t, /prevents nothing/); assert.match(t, /changes neither the Run nor the equivalence of Runs/);
  const m = t.match(/```json relations\n([\s\S]*?)\n```/); assert.ok(m, 'no relations record');
  const r = JSON.parse(m[1]);
  assert.equal(r.consumer['redefines-supplier-service'], false); assert.equal(r.consumer['definitions-per-actor'], 'many');
  assert.equal(r.consumer['initial-definition-per-actor'], 'starting-scope-not-limit');
  assert.equal(r.definition['carries-workflow'], false); assert.equal(r.judgement.type, 'detective'); assert.equal(r.judgement.prevents, false);
  assert.equal(r.judgement['missing-evidence'], 'unknown'); assert.equal(r.judgement.semantic, true); assert.equal(r.judgement['arbitrary-identifier'], 'not-suitable'); assert.equal(r.run.equivalence, 'unchanged');
}
