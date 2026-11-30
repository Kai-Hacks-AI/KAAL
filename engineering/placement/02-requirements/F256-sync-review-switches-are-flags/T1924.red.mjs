// Case engineering/T1924 tests: engineering/F256
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const dir = join(repo, 'engineering/14-operations/controls');
export const id = 'engineering/T1924';
export const tests = ['engineering/F256'];
export const title = 'the approve Sync switch is a recognized flag row, and the reviewer is a record, never a flag';
export async function run() {
  const { parseFlags } = await import(pathToFileURL(join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/flags.mjs')).href);
  const { flagState } = await import(pathToFileURL(join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/stamp.mjs')).href);
  const rows = parseFlags(readFileSync(join(dir, 'flags.json'), 'utf8'));
  const approve = rows.filter((r) => r.control === 'release/CTL8' && r.name === 'KAAL_SYNC_APPROVE');
  assert.ok(approve.length > 0, 'flags.json has no KAAL_SYNC_APPROVE row for release/CTL8');
  const PLACES = ['Collecting', 'Hotfixing', 'Wiring'];
  assert.deepEqual(approve.map((r) => r.place).sort(), PLACES, 'KAAL_SYNC_APPROVE rows are at Collecting, Hotfixing and Wiring');
  for (const r of approve) assert.equal(r.value, 'advisory', `${r.control}@${r.place}: approve starts as the dry run`);
  const verify = rows.filter((r) => r.control === 'release/CTL7');
  assert.deepEqual(verify.map((r) => r.place).sort(), PLACES, 'release/CTL7 has a row at Collecting, Hotfixing and Wiring');
  for (const r of verify) assert.notEqual(flagState(r.value), 'UNKNOWN', `${r.control}@${r.place}: the value ${r.value} is not recognized`);
  // D9: no CTL7 weakening. The DO pins each CTL7 value to the live value Release confirms; until then this Case only demands a recognized value.
  assert.equal(rows.filter((r) => r.name === 'KAAL_SYNC_REVIEWER').length, 0, 'the reviewer is data, not a flag');
  const file = join(dir, 'sync-review.json');
  assert.ok(existsSync(file), 'engineering/14-operations/controls/sync-review.json is absent');
  const rec = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(rec.schema, 'kaal-engineering/sync-review@1');
  assert.ok(typeof rec.reviewer === 'string' && rec.reviewer.length > 0, 'reviewer is empty');
}
