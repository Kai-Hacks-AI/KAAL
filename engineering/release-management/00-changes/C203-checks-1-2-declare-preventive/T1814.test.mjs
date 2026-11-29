// Case release/T1814 tests: release/C203 (amendment). Enduring behavior: a control whose record declares detective at a station is ready for a swap once its flag is recognised, and its entry reports without ever blocking. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const SRC = join(repo, 'engineering/release-management/05-src');
const load = (rel) => import(pathToFileURL(join(SRC, rel)).href);
export const id = 'release/T1814';
export const tests = ['release/C203'];
export const title = 'a control declared detective at a station is ready under an advisory flag, is a gap when undeclared or unflagged, and never blocks under any flag';
export async function run() {
  const { readiness } = await load('lib/adoption-ready.mjs');
  const { fromEnv } = await load('lib/entry-flag.mjs');
  const { ENTRIES, exitOfRun, flags, record, JUDGED, TARGET } = await import(pathToFileURL(join(repo, 'engineering/release-management/00-changes/C201-entries-adopt-the-flag-once/fixture.mjs')).href);
  const ID = 'release/CTL23', P = 'engineering/release-management/04-controls/CTL23-verify-delivery/CTL23.md';
  const detective = (stations) => record(ID, stations).replace('type: preventive', 'type: detective');
  const declared = detective(JUDGED.map((s) => `${s}:detective`).join(', '));
  const ready = (recordText, flagsText) => readiness({ recordPaths: [P], recordTexts: { [P]: recordText }, flagsText });
  assert.deepEqual(ready(declared, flags([ID], JUDGED, 'advisory')).gaps, [], 'detective declared and advisory is ready');
  assert.deepEqual(ready(declared, flags([ID], JUDGED, 'on')).gaps, [], 'detective declared and on is ready: it gates nothing either way');
  assert.equal(ready(detective(''), flags([ID], JUDGED, 'advisory')).ok, false, 'a record that declares no station is a gap');
  assert.equal(ready(declared, flags([ID], JUDGED, 'advisory', [ID, 'Wiring'])).ok, false, 'a missing flag entry is a gap');
  assert.equal(ready(declared, undefined).ok, false, 'a missing flag file is a gap');
  assert.equal(ready(declared, flags([ID], JUDGED, null)).ok, false, 'a stopped flag is a gap: the check would not run');
  const mixed = ready(detective(`Collecting:detective, Hotfixing:preventive, Promoting:detective, Wiring:detective`), flags([ID], JUDGED, 'advisory'));
  assert.equal(mixed.gaps.length, 1, 'only the preventive station that is not on is a gap'); assert.match(mixed.gaps[0], /CTL23@Hotfixing/);
  // the entry: detective declared, it reports under advisory and under on, and never blocks
  const [module, , how, bad, good] = ENTRIES.find((e) => e[1] === ID);
  const dir = mkdtempSync(join(tmpdir(), 'c203-det-'));
  writeFileSync(join(dir, 'record.md'), declared);
  for (const station of JUDGED) for (const value of ['advisory', 'on']) {
    const f = join(dir, `${station}-${value}.json`); writeFileSync(f, flags([ID], JUDGED, value));
    const entry = fromEnv({ id: ID, env: { KAAL_DEFAULT: 'main', GITHUB_RUN_ID: '7', KAAL_CONTROL_RECORD: join(dir, 'record.md'), KAAL_FLAGS: f }, baseRef: TARGET[station] });
    let r = await exitOfRun({ module, id: ID, how, facts: bad, entry });
    assert.equal(r.exit, 0, `${ID}@${station}@${value}: a detective control never blocks`); assert.equal(r.answer.verdict, 'REPORT', `${ID}@${station}@${value}: it reports`);
    r = await exitOfRun({ module, id: ID, how, facts: good, entry });
    assert.equal(r.exit, 0, `${ID}@${station}@${value}: satisfied facts pass`);
  }
}
