// Case release/T1859 tests: release/C215. The delivery declaration lists four companions, two per ratchet, and the parser stays strict. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const R = (p) => pathToFileURL(join(repo, 'engineering/release-management/05-src/' + p)).href;
const C = 'engineering/release-management/04-controls/';
const P20 = { b: C + 'CTL20-gate-verify-triggers/baseline.json', h: C + 'CTL20-gate-verify-triggers/history.jsonl' };
const P36 = { b: C + 'CTL36-verify-workflow-names/baseline.json', h: C + 'CTL36-verify-workflow-names/history.jsonl' };
const known = { roots: ['.github'], wirable: ['.github'], files: [], companions: [
  { path: P20.b, shape: 'baseline-list', ratchet: 'CTL20' }, { path: P20.h, shape: 'history-line', ratchet: 'CTL20' },
  { path: P36.b, shape: 'baseline-keyed', ratchet: 'CTL36' }, { path: P36.h, shape: 'history-line', ratchet: 'CTL36' }] };
const T = '.github/workflows/old.yml', A = '.github/workflows/a.yml', B = '.github/workflows/b.yml';
const line = (o) => `${JSON.stringify({ at: 'y', change: 'release/C216', ...o })}\n`;
const pair = { kind: 'remove', source: 'retired/source', target: T, sha256: 'sha:OLD' };
const gone = { path: T, removed: true };
const mk = (base) => { const texts = { [T]: 'OLD', ...base }; return (judge, changed, pairs = [pair]) => judge({ changed, pairs, onMain: () => false, baseText: (p) => texts[p], hash: (s) => `sha:${s}`, read: () => known }); };
export const id = 'release/T1859';
export const tests = ['release/C215'];
export const title = 'the declaration lists the baseline and history of CTL20 and CTL36 as companions and the parser refuses a malformed list';
export async function run() {
  const mod = await import(R('delivery/locations.mjs'));
  const json = JSON.parse(readFileSync(join(repo, 'engineering/release-management/03-architecture/A67-delivery-locations/delivery-locations.json'), 'utf8'));
  assert.deepEqual(json.companions.map(({ path, shape, ratchet }) => ({ path, shape, ratchet })), known.companions);
  assert.deepEqual(mod.parseLocations(json).companions.map((c) => c.ratchet), ['CTL20', 'CTL20', 'CTL36', 'CTL36']);
  const base = { locations: [{ root: '.github', wirable: true }], files: [] };
  const x = (n, shape, ratchet) => ({ path: `engineering/x/${n}`, shape, ratchet });
  const ok = [x('b20.json', 'baseline-list', 'CTL20'), x('h20.jsonl', 'history-line', 'CTL20')];
  assert.equal(mod.parseLocations({ ...base, companions: ok }).companions.length, 2);
  for (const [why, companions] of [
    ['a missing ratchet name', [{ path: 'engineering/x/b.json', shape: 'baseline-list' }, x('h.jsonl', 'history-line', 'CTL20')]],
    ['a ratchet with two baselines', [...ok, x('b2.json', 'baseline-keyed', 'CTL20')]],
    ['a ratchet with no history', [ok[0]]],
    ['an unknown shape', [x('b.json', 'other', 'CTL20'), ok[1]]],
    ['a duplicate path', [ok[0], { ...ok[1], path: ok[0].path }]],
    ['a path under a wirable root', [{ ...ok[0], path: '.github/workflows/b.json' }, ok[1]]],
  ]) assert.throws(() => mod.parseLocations({ ...base, companions }), Error, `${why} is accepted`);
}
