// Case release/T1861 tests: release/C215. The keyed shrink takes out exactly the entries of the target and nothing else. Executable draft: RED until the DO.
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
export const id = 'release/T1861';
export const tests = ['release/C215'];
export const title = 'the keyed baseline loses exactly the entries that start with the target and a sibling path stays';
export async function run() {
  const { judge } = await import(R('wiring/wire-judge.mjs'));
  const oldH = '{"at":"x","change":"c","from":null,"to":3,"removed":[]}\n';
  const sib = `${T}.bak:generic-name`;
  const ok = mk({ [P36.b]: JSON.stringify([`${A}:generic-name`, `${T}:generic-name`, `${T}:other-rule`, sib]), [P36.h]: oldH });
  const hist = (removed, to) => ({ path: P36.h, text: oldH + line({ from: 4, to, removed }) });
  const bl = (list) => ({ path: P36.b, text: JSON.stringify(list) });
  const both = [`${T}:generic-name`, `${T}:other-rule`];
  assert.equal(ok(judge, [gone, bl([`${A}:generic-name`, sib]), hist(both, 2)]), true, 'every entry of the target goes and the sibling stays');
  assert.equal(ok(judge, [gone, bl([`${A}:generic-name`, `${T}:other-rule`, sib]), hist([both[0]], 3)]), false, 'an entry of the target that stays is accepted');
  assert.equal(ok(judge, [gone, bl([`${A}:generic-name`]), hist([...both, sib], 1)]), false, 'the sibling path taken for the target is accepted');
  assert.equal(ok(judge, [gone, bl([sib]), hist(both, 1)]), false, 'another entry lost is accepted');
}
