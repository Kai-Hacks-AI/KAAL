// Case release/T1864 tests: release/C215. C206 is unchanged for a CTL20-only removal. Executable draft: RED until the DO.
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
export const id = 'release/T1864';
export const tests = ['release/C215'];
export const title = 'a removal listed in CTL20 alone behaves as C206 and a keyed history spells its entries as the baseline does';
export async function run() {
  const { judge } = await import(R('wiring/wire-judge.mjs'));
  const oldH = '{"at":"x","change":"c","from":null,"to":3,"removed":[]}\n';
  const ok = mk({ [P20.b]: JSON.stringify([A, B, T]), [P20.h]: oldH, [P36.b]: JSON.stringify([`${A}:generic-name`]), [P36.h]: oldH });
  const g20 = [{ path: P20.b, text: JSON.stringify([A, B]) }, { path: P20.h, text: oldH + line({ from: 3, to: 2, removed: [T] }) }];
  assert.equal(ok(judge, [gone, ...g20]), true, 'the check 3 shape is accepted as before');
  assert.equal(ok(judge, [gone, ...g20, { path: P36.b, text: JSON.stringify([]) }]), false, 'a CTL36 change beside a CTL20-only removal is accepted');
  assert.equal(ok(judge, [gone, g20[0], { path: P20.h, text: oldH + line({ from: 3, to: 2, removed: [`${T}:generic-name`] }) }]), false, 'a CTL20 history that is not the path itself is accepted');
}
