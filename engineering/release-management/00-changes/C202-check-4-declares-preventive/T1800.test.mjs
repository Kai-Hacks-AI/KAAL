// Case release/T1800 tests: release/C202. The records of CTL40 and CTL41 declare preventive at exactly the four stations a target can have, and change nothing else.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const RM = join(repo, 'engineering/release-management');
export const id = 'release/T1800';
export const tests = ['release/C202'];
export const title = 'CTL40 and CTL41 are valid records declaring preventive at Collecting, Hotfixing, Promoting and Wiring, and nothing else of them changed';
export async function run() {
  const { findControls } = await import(pathToFileURL(join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/find-controls.mjs')).href);
  const { STATIONS } = await import(pathToFileURL(join(RM, '05-src/lib/stations.mjs')).href);
  const WANT = ['Collecting', 'Hotfixing', 'Promoting', 'Wiring'];
  for (const [path, cid, title, has] of [['04-controls/CTL40-verify-promotion-origin/CTL40.md', 'release/CTL40', 'verify Promotion origin', 'release/I50'], ['04-controls/CTL41-verify-promotion-head-evidence/CTL41.md', 'release/CTL41', 'verify Promotion head evidence', null]]) {
    const text = readFileSync(join(RM, path), 'utf8');
    const found = findControls([{ path, text }], { stations: STATIONS });
    const c = found.controls.find((x) => x.id === cid);
    assert.ok(c && c.valid, `${cid} is a valid record: ${JSON.stringify(found.problems ?? [])}`);
    assert.deepEqual(c.stations.map((s) => s.station), WANT, `${cid}: the four stations, in order`);
    for (const s of c.stations) { assert.equal(s.mode, 'preventive', `${cid}@${s.station}: preventive`); assert.ok(STATIONS.includes(s.station), `${s.station} is a station`); }
    // the rest of the record is as it was
    assert.match(text, new RegExp(`^id: ${cid}$`, 'm')); assert.match(text, /^type: preventive$/m); assert.match(text, /^status: designed$/m);
    assert.match(text, /^evidence: \[fixture:2, real:2, provoked:1:fail\]$/m); assert.equal((text.match(/^stations:/gm) ?? []).length, 1, 'one declaration');
    assert.match(text, /gates nothing yet/, `${cid}: the body still says it gates nothing yet`);
  }
}
