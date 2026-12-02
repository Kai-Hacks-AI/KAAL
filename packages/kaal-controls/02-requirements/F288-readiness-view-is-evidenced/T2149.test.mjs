// Case controls/T2149 tests: controls/F288
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const repo = join(pkg, '..', '..');
const file = join(pkg, '03-architecture/A240-npmjs-readiness/readiness.md');
export const id = 'controls/T2149';
export const tests = ['controls/F288'];
const STRATEGIES = ['Controls', 'Ratchet', 'Drift', 'Routing', 'Assignment', 'Approve', 'Inspect', 'Dispatch'];
const MILESTONES = ['Defined', 'Library', 'Self-adopted', 'Proven'];
const STATUSES = ['Complete', 'Partial', 'Planned', 'Pending', 'Not started', 'Not required', 'Unverified'];
const rows = (text) => text.split('\n').filter((l) => /^\|/.test(l)).map((l) => l.replace(/^\||\|\s*$/g, '').split('|').map((c) => c.trim()));
export const title = 'readiness.md holds one table with the Controls library and the seven strategies as rows and Defined, Library, Self-adopted and Proven as columns, in order';
export async function run() {
  assert.ok(existsSync(file), 'readiness.md is absent');
  const table = rows(readFileSync(file, 'utf8')).filter((r) => !/^-+$/.test(r[0].replace(/\s|:/g, '')));
  assert.deepEqual(table[0], ['Subject', ...MILESTONES], 'the header is not Subject, Defined, Library, Self-adopted, Proven');
  assert.deepEqual(table.slice(1).map((r) => r[0]), STRATEGIES, 'the rows are not the Controls library and the seven strategies in order');
  for (const r of table) assert.equal(r.length, 5, `row ${r[0]} does not have a subject and four cells`);
}
