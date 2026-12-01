// Case engineering/T1924 tests: engineering/F256
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const dir = join(repo, 'engineering/14-operations/controls');
export const id = 'engineering/T1924';
export const tests = ['engineering/F256'];
export const title = 'the approve Sync switch is an advisory flag row, CTL7 stays on, and no flag names the dropped reviewer variable';
export async function run() {
  const { parseFlags } = await import(pathToFileURL(join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/flags.mjs')).href);
  const rows = parseFlags(readFileSync(join(dir, 'flags.json'), 'utf8'));
  const approve = rows.filter((r) => r.control === 'release/CTL8' && r.name === 'KAAL_SYNC_APPROVE');
  assert.ok(approve.length > 0, 'flags.json has no KAAL_SYNC_APPROVE row for release/CTL8');
  const PLACES = ['Collecting', 'Hotfixing', 'Wiring'];
  assert.deepEqual(approve.map((r) => r.place).sort(), PLACES, 'KAAL_SYNC_APPROVE rows are at Collecting, Hotfixing and Wiring');
  for (const r of approve) assert.equal(r.value, 'advisory', `${r.control}@${r.place}: approve starts as the dry run`);
  const verify = rows.filter((r) => r.control === 'release/CTL7');
  assert.deepEqual(verify.map((r) => r.place).sort(), PLACES, 'release/CTL7 has a row at Collecting, Hotfixing and Wiring');
  for (const r of verify) assert.equal(r.value, 'on', `${r.control}@${r.place}: CTL7 stays on (D9, no weakening), never advisory or off`);
  assert.equal(rows.filter((r) => r.name === 'KAAL_SYNC_REVIEWER').length, 0, 'KAAL_SYNC_REVIEWER is dropped, not a flag');
}
