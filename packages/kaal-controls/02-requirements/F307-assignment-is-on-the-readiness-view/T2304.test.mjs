// Case controls/T2304 tests: controls/F307
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2304';
export const tests = ['controls/F307'];
export const title = "the Assignment row of the readiness view cites references/assignment.md as its definition, still names what is unverified, and is not Proven";
export async function run() {
  const view = join(pkg, '03-architecture/A240-npmjs-readiness/readiness.md');
  assert.ok(existsSync(view), 'the readiness view is absent');
  const rows = readFileSync(view, 'utf8').split('\n').filter((l) => /^\| Assignment \|/.test(l));
  assert.equal(rows.length, 2, 'the view has not two Assignment rows');
  assert.ok(rows[0].includes('references/assignment.md'), 'the Assignment row does not cite assignment.md');
  assert.match(rows[0], /no consumer|no independent trial|no adoption/i, 'the row does not name what is unverified');
  assert.doesNotMatch(rows[0], /\|\s*Proven:/, 'the row says Proven');
}
