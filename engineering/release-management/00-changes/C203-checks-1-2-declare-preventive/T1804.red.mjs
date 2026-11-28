// Case release/T1804 tests: release/C203. Acceptance of this Change (change-specific, retired with the declarations' own ACT if they change): CTL42 and CTL23 are valid records declaring preventive at Collecting, Hotfixing, Promoting and Wiring, and nothing else of them changed
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const RM = join(repo, 'engineering/release-management');
export const id = 'release/T1804';
export const tests = ['release/C203'];
export const title = 'CTL42 and CTL23 are valid records declaring preventive at Collecting, Hotfixing, Promoting and Wiring, and nothing else of them changed';
export async function run() {
  const { findControls } = await import(pathToFileURL(join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/find-controls.mjs')).href);
  const { STATIONS } = await import(pathToFileURL(join(RM, '05-src/lib/stations.mjs')).href);
  const WANT = ['Collecting', 'Hotfixing', 'Promoting', 'Wiring'];
  for (const [path, cid, type, evidence] of [['04-controls/CTL42-verify-github-alone/CTL42.md','release/CTL42','preventive','[fixture:2, real:2, provoked:1:fail]'],['04-controls/CTL23-verify-delivery/CTL23.md','release/CTL23','detective','[fixture:2, real:1, provoked:1:fail]']]) {
    const text = readFileSync(join(RM, path), 'utf8');
    const found = findControls([{ path, text }], { stations: STATIONS });
    const c = found.controls.find((x) => x.id === cid);
    assert.ok(c && c.valid, `${cid} is a valid record: ${JSON.stringify(found.problems ?? [])}`);
    assert.deepEqual(c.stations.map((s) => s.station), WANT, `${cid}: the four stations, in order`);
    for (const s of c.stations) { assert.equal(s.mode, 'preventive', `${cid}@${s.station}: preventive`); assert.ok(STATIONS.includes(s.station), `${s.station} is a station`); }
    assert.match(text, new RegExp(`^id: ${cid}$`, 'm')); assert.match(text, new RegExp(`^type: ${type}$`, 'm')); assert.match(text, /^status: designed$/m);
    assert.ok(text.includes(`evidence: ${evidence}`), `${cid}: evidence unchanged`); assert.equal((text.match(/^stations:/gm) ?? []).length, 1, 'one declaration');
    assert.match(text, /gates nothing/, `${cid}: the body still says it gates nothing yet`);
  }
}
