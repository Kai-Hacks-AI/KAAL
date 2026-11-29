// Case release/T1809 tests: release/C206. The install judge accepts a removal with its own ratchet-baseline shrink and refuses every other companion change. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1809';
export const tests = ['release/C206'];
export const title = 'a removal carries the exact shrink of its baseline entry and its history line, and nothing else of the companions is accepted';
export async function run() {
  const { judge } = await import(pathToFileURL(join(repo, 'engineering/release-management/05-src/wiring/wire-judge.mjs')).href);
  const T = '.github/workflows/old.yml', A = '.github/workflows/a.yml', B = '.github/workflows/b.yml';
  const BP = 'engineering/release-management/04-controls/CTL20-gate-verify-triggers/baseline.json';
  const HP = 'engineering/release-management/04-controls/CTL20-gate-verify-triggers/history.jsonl';
  const known = { roots: ['.github'], wirable: ['.github'], files: [], companions: [{ path: BP, shape: 'baseline-list' }, { path: HP, shape: 'history-line' }] };
  const oldB = JSON.stringify([A, B, T]), oldH = '{"at":"x","change":"c","from":null,"to":3,"removed":[]}\n';
  const line = (o) => `${JSON.stringify({ at: 'y', change: 'release/C205', from: 3, to: 2, removed: [T], ...o })}\n`;
  const texts = { [T]: 'OLD', [BP]: oldB, [HP]: oldH };
  const ctx = { onMain: () => false, baseText: (p) => texts[p], hash: (s) => `sha:${s}`, read: () => known };
  const pair = { kind: 'remove', source: 'retired/source', target: T, sha256: 'sha:OLD' };
  const gone = { path: T, removed: true };
  const goodB = { path: BP, text: JSON.stringify([A, B]) }, goodH = { path: HP, text: oldH + line() };
  const ok = (changed, pairs = [pair]) => judge({ changed, pairs, ...ctx });
  assert.equal(ok([gone, goodB, goodH]), true, 'the exact shrink is accepted');
  assert.equal(ok([gone, { path: BP, text: JSON.stringify([A]) }, goodH]), false, 'a baseline that loses another entry is accepted');
  assert.equal(ok([gone, { path: BP, text: JSON.stringify([A, B, '.github/workflows/new.yml']) }, goodH]), false, 'a baseline that gains an entry is accepted');
  assert.equal(ok([gone, goodH]), false, 'a missing baseline companion is accepted');
  assert.equal(ok([gone, goodB]), false, 'a missing history companion is accepted');
  assert.equal(ok([gone, goodB, { path: HP, text: 'rewritten\n' }]), false, 'a rewritten history is accepted');
  assert.equal(ok([gone, goodB, { path: HP, text: oldH + line({ removed: [A] }) }]), false, 'a history line naming another target is accepted');
  assert.equal(ok([goodB, goodH], []), false, 'companions with no removal are accepted');
  const unlisted = { ...pair, target: '.github/workflows/unlisted.yml' };
  texts['.github/workflows/unlisted.yml'] = 'OLD';
  assert.equal(ok([{ path: unlisted.target, removed: true }, goodB, goodH], [unlisted]), false, 'a companion change beside a removal that the baseline does not list is accepted');
  assert.equal(ok([{ path: unlisted.target, removed: true }], [unlisted]), true, 'a removal the baseline does not list needs no companion');
}
