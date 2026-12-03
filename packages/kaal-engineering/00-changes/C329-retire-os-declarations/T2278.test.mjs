// Case engineering/T2278 tests: engineering/F278
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const NOTE = join(repo, 'engineering/placement/os-need.retirement.md');
export const id = 'engineering/T2278';
export const tests = ['engineering/F278'];
export const title = 'Guard declares the OS-Declarations check, and a retirement note states that each capability removes its own declarations and entries and that the record and the Ratchet retire at zero';
export async function run() {
  const decl = join(repo, '.kaal/config/guard/OS-Declarations.md');
  assert.ok(existsSync(decl), '.kaal/config/guard/OS-Declarations.md does not exist');
  const g = readFileSync(decl, 'utf8');
  assert.match(g, /^type: Guard\/Check$/m);
  assert.match(g, /^runs: \[[^\]]*\bci\b[^\]]*\]$/m);
  assert.match(g, /^facts: \[[^\]]*\bbase\b[^\]]*\]$/m);
  assert.ok(existsSync(NOTE), 'engineering/placement/os-need.retirement.md does not exist');
  const t = readFileSync(NOTE, 'utf8');
  assert.match(t, /each capability removes its own/i);
  assert.match(t, /at zero/i);
  assert.match(t, /ratchet/i);
}
