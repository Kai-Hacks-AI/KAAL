// Case release/T1860 tests: release/C215. The install judge accepts a removal that both ratchets list with both exact shrinks, and refuses every other companion change. Executable draft: RED until the DO.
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
export const id = 'release/T1860';
export const tests = ['release/C215'];
export const title = 'a removal listed in both baselines carries both exact shrinks and nothing else is accepted';
export async function run() {
  const { judge } = await import(R('wiring/wire-judge.mjs'));
  const oldH = '{"at":"x","change":"c","from":null,"to":3,"removed":[]}\n';
  const b20 = JSON.stringify([A, B, T]), b36 = JSON.stringify([`${A}:generic-name`, `${T}:generic-name`]);
  const ok = mk({ [P20.b]: b20, [P20.h]: oldH, [P36.b]: b36, [P36.h]: oldH });
  const g20 = [{ path: P20.b, text: JSON.stringify([A, B]) }, { path: P20.h, text: oldH + line({ from: 3, to: 2, removed: [T] }) }];
  const g36 = [{ path: P36.b, text: JSON.stringify([`${A}:generic-name`]) }, { path: P36.h, text: oldH + line({ from: 2, to: 1, removed: [`${T}:generic-name`] }) }];
  assert.equal(ok(judge, [gone, ...g20, ...g36]), true, 'both exact shrinks are accepted');
  assert.equal(ok(judge, [gone, ...g20]), false, 'the CTL36 pair missing is accepted');
  assert.equal(ok(judge, [gone, ...g36]), false, 'the CTL20 pair missing is accepted');
  assert.equal(ok(judge, [gone, g20[0], g20[1], g36[0]]), false, 'the CTL36 history missing is accepted');
  assert.equal(ok(judge, [gone, ...g20, g36[0], { path: P36.h, text: 'rewritten\n' }]), false, 'a rewritten CTL36 history is accepted');
  assert.equal(ok(judge, [gone, ...g20, g36[0], { path: P36.h, text: oldH + line({ from: 2, to: 1, removed: [T] }) }]), false, 'a keyed history that does not spell the entry as the baseline does is accepted');
}
