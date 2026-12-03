// Case controls/T2151 tests: controls/F288
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const repo = join(pkg, '..', '..');
const file = join(pkg, '03-architecture/A240-npmjs-readiness/readiness.md');
export const id = 'controls/T2151';
export const tests = ['controls/F288'];
const STRATEGIES = ['Controls', 'Ratchet', 'Drift', 'Routing', 'Assignment', 'Approve', 'Inspect', 'Dispatch'];
const MILESTONES = ['Defined', 'Library', 'Self-adopted', 'Proven'];
const STATUSES = ['Complete', 'Partial', 'Planned', 'Pending', 'Not started', 'Not required', 'Unverified'];
const BASS = ['AGENTS.md', 'Skill', 'Scripts'];
const tables = (text) => text.split(/\n\s*\n/).map((b) => rows(b).filter((r) => !/^-+$/.test(r[0].replace(/\s|:/g, '')))).filter((t) => t.length);
const rows = (text) => text.split('\n').filter((l) => /^\|/.test(l)).map((l) => l.replace(/^\||\|\s*$/g, '').split('|').map((c) => c.trim()));
export const title = 'every file path cited in the view exists in the repository, and the view cites no thread, message or session identifier';
export async function run() {
  assert.ok(existsSync(file), 'readiness.md is absent');
  const text = readFileSync(file, 'utf8');
  assert.doesNotMatch(text, /cmsg_|session_|cse_/, 'the view cites a thread, message or session');
  const paths = [...text.matchAll(/`([^`\s]*\/[^`\s]*)`/g)].map((m) => m[1]);
  assert.ok(paths.length >= 10, 'the view cites too few file paths to be evidenced');
  for (const p of paths) assert.ok(existsSync(join(repo, p)), `a cited path does not exist: ${p}`);
}
