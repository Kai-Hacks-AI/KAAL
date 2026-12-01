// Case controls/T2114 tests: controls/F276
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2114';
export const tests = ['controls/F276'];
export const title = 'A233 records maturity as movement towards Program where appropriate, without removing Human or Agent participation and without being an authority';
export function run() {
  const text = readFileSync(join(pkg, '03-architecture/A233-haptic-definition/A233.md'), 'utf8');
  const r = JSON.parse(/```json relations\n([\s\S]*?)\n```/.exec(text)[1]);
  assert.deepEqual(r.maturity, { direction: 'program', where: 'appropriate', 'improves-only-on-evidence': true, 'removes-participation': false, 'is-authority': false });
  assert.equal(r['maturity-field'], false, 'a maturity field was introduced');
  assert.deepEqual(r['human-agent-governed-by'], ['directive', 'preventive', 'detective', 'corrective']);
  assert.equal(r.program, 'embodies-controlled-behaviour-subject-to-verification');
  assert.ok(r.kinds.includes('human') && r.kinds.includes('agent'), 'maturity removed a kind');
}
