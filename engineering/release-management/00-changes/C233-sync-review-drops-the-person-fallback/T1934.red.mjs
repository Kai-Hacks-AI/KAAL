// Case release/T1934 tests: release/C233. The sync-act source passes no fallback and keeps the whole approve path; the install waits for its WIRE. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1934';
export const tests = ['release/C233'];
export const title = 'the sync-act source passes no KAAL_SYNC_REVIEWER and still reads the approve switch and the Approver credential';
export async function run() {
  const text = readFileSync(join(repo, 'engineering/release-management/05-src/wiring/workflows/sync-act.yml'), 'utf8');
  const code = text.split('\n').filter((l) => !l.trimStart().startsWith('#')).join('\n');
  assert.doesNotMatch(code, /KAAL_SYNC_REVIEWER/, 'the source still passes the fallback variable');
  for (const need of ['vars.KAAL_SYNC_APPROVE', 'vars.KAAL_APP_APPROVER_ID', 'secrets.KAAL_APP_APPROVER_KEY']) assert.ok(code.includes(need), `the approve path lost ${need}`);
}
