// Case engineering/T1832 tests: engineering/F111
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const FILE = join(repo, 'engineering/14-operations/controls/flags.json');
const SOURCES = join(repo, 'engineering/release-management/05-src/wiring/workflows');
const scripts = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts');
export const id = 'engineering/T1832';
export const tests = ['engineering/F111'];
export const title = 'every control record a plain workflow source of release names with KAAL_CONTROL_RECORD has a flag entry, identified by the record\'s own id, at every station a target can have (the answers of stationOf), and a control missing at one station is refused naming both';
// An enduring Case: it follows the sources and the station mapping, never a list of its own, so a later entry, flip or swap does not break it.
export function missing(records, entries, stations) {
  const have = new Set(entries.map((e) => `${e.control}@${e.place}`));
  const out = [];
  for (const control of records) for (const place of stations) if (!have.has(`${control}@${place}`)) out.push(`${control}@${place}`);
  return out;
}
export async function run() {
  assert.ok(existsSync(FILE), 'engineering/14-operations/controls/flags.json is absent');
  const { parseFlags } = await import(pathToFileURL(join(scripts, 'flags.mjs')).href);
  const { stationOf } = await import(pathToFileURL(join(repo, 'engineering/release-management/05-src/lib/stations.mjs')).href);
  const stations = [...new Set(['main', 'kaal/x', 'hotfix/x', 'wire/x'].map((baseRef) => stationOf({ baseRef, defaultBranch: 'main' })))];
  assert.equal(stations.length, 4, 'the mapping gives one station per lineage');
  const records = new Set();
  for (const f of readdirSync(SOURCES).filter((n) => n.endsWith('-plain.yml'))) {
    for (const m of readFileSync(join(SOURCES, f), 'utf8').matchAll(/KAAL_CONTROL_RECORD:\s*(\S+)/g)) {
      const rec = join(repo, m[1]);
      assert.ok(existsSync(rec), `${f}: the record ${m[1]} is absent`);
      const id = /^id:\s*(\S+)\s*$/m.exec(readFileSync(rec, 'utf8'));
      assert.ok(id, `${m[1]} carries no id`);
      records.add(id[1]);
    }
  }
  assert.ok(records.size > 0, 'the plain sources name at least one control record');
  assert.deepEqual(missing(records, parseFlags(readFileSync(FILE, 'utf8')), stations), [], 'every adopting control has an entry at every station');
  // The judge itself, over made-up facts, so the rule does not depend on what the file holds today.
  const e = (control, place) => ({ control, place, name: 'KAAL_X_Y', value: 'advisory' });
  const four = ['Collecting', 'Hotfixing', 'Promoting', 'Wiring'];
  assert.deepEqual(missing(['release/CTL1'], four.map((p) => e('release/CTL1', p)), four), [], 'a control at every station is complete');
  assert.deepEqual(missing(['release/CTL1'], four.slice(1).map((p) => e('release/CTL1', p)), four), ['release/CTL1@Collecting'], 'a missing station is named with its control');
  assert.deepEqual(missing(['release/CTL1'], four.map((p) => e('core/CTL1', p)), four).length, 4, 'the same number of another capability does not count');
}
