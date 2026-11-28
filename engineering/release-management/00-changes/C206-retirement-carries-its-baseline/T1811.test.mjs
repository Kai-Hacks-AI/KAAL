// Case release/T1811 tests: release/C206. The delivery declaration holds exactly the two CTL20 files as companions, and the parser keeps the list strict. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1811';
export const tests = ['release/C206'];
export const title = 'the declaration lists exactly the baseline and history of CTL20 as companions and the parser refuses a malformed list';
export async function run() {
  const mod = await import(pathToFileURL(join(repo, 'engineering/release-management/05-src/delivery/locations.mjs')).href);
  const json = JSON.parse(readFileSync(join(repo, 'engineering/release-management/03-architecture/A67-delivery-locations/delivery-locations.json'), 'utf8'));
  const d = '04-controls/CTL20-gate-verify-triggers';
  assert.deepEqual(json.companions, [
    { path: `engineering/release-management/${d}/baseline.json`, shape: 'baseline-list', what: json.companions?.[0]?.what },
    { path: `engineering/release-management/${d}/history.jsonl`, shape: 'history-line', what: json.companions?.[1]?.what },
  ]);
  const parsed = mod.parseLocations(json);
  assert.deepEqual(parsed.companions.map((c) => c.shape), ['baseline-list', 'history-line']);
  const base = { locations: [{ root: '.github', wirable: true }], files: [] };
  const P = 'engineering/x/baseline.json';
  assert.deepEqual(mod.parseLocations(base).companions, [], 'no field, no companions');
  for (const [why, companions] of [['an unknown shape', [{ path: P, shape: 'other' }]], ['a duplicate path', [{ path: P, shape: 'baseline-list' }, { path: P, shape: 'history-line' }]], ['a path under a wirable root', [{ path: '.github/workflows/x.json', shape: 'baseline-list' }]], ['an unsafe path', [{ path: '../x.json', shape: 'baseline-list' }]], ['a list that is not a list', 'x']]) {
    assert.throws(() => mod.parseLocations({ ...base, companions }), Error, `${why} is accepted`);
  }
}
