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
const BASS = ['AGENTS.md', 'Skill', 'Scripts'];
const tables = (text) => text.split(/\n\s*\n/).map((b) => rows(b).filter((r) => !/^-+$/.test(r[0].replace(/\s|:/g, '')))).filter((t) => t.length);
const rows = (text) => text.split('\n').filter((l) => /^\|/.test(l)).map((l) => l.replace(/^\||\|\s*$/g, '').split('|').map((c) => c.trim()));
export const title = 'readiness.md holds two tables: the Controls library and the seven strategies against Defined, Library, Self-adopted and Proven, and the same rows against the BASS layers AGENTS.md, Skill and Scripts, in order';
export async function run() {
  assert.ok(existsSync(file), 'readiness.md is absent');
  const [milestones, layers] = tables(readFileSync(file, 'utf8'));
  assert.ok(milestones && layers, 'readiness.md does not hold two tables');
  for (const [t, head] of [[milestones, MILESTONES], [layers, BASS]]) {
    assert.deepEqual(t[0], ['Subject', ...head], `the header is not Subject, ${head.join(', ')}`);
    assert.deepEqual(t.slice(1).map((r) => r[0]), STRATEGIES, 'the rows are not the Controls library and the seven strategies in order');
    for (const r of t) assert.equal(r.length, head.length + 1, `row ${r[0]} does not have a subject and ${head.length} cells`);
  }
}
