// Case release/T2014 tests: release/C268. verify Triggers is plain when no baseline file exists anywhere; unreadable is UNKNOWN; no history is read. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T2014';
export const tests = ['release/C268'];
export const title = 'with no baseline file anywhere any use of pull_request_target fails and none passes; a present but unreadable baseline is UNKNOWN';
export async function run() {
  const { judge, BASELINE } = await import(pathToFileURL(`${repo}/engineering/release-management/05-src/triggers/verify-triggers.mjs`).href);
  const a = { '.github/workflows/a.yml': 'on:\n  pull_request:\n' };
  const use = { ...a, '.github/workflows/b.yml': 'on:\n  pull_request_target:\n' };
  assert.equal(judge({ base: a, head: a }).verdict, 'PASS');
  const f = judge({ base: a, head: use });
  assert.equal(f.verdict, 'FAIL'); assert.match(f.reasons.join(' '), /b\.yml/);
  assert.equal(judge({ base: { ...a, [BASELINE]: null }, head: a }).verdict, 'UNKNOWN', 'an unreadable base baseline');
  assert.equal(judge({ base: { ...a, [BASELINE]: '[]' }, head: { ...a, [BASELINE]: null } }).verdict, 'UNKNOWN', 'an unreadable head baseline');
  assert.equal(judge({ base: a, head: a, fallback: null }).verdict, 'UNKNOWN', 'an unreadable fallback');
}
