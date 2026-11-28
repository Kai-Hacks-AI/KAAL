// Case release/T1812 tests: release/C206 (amendment). The companion exception cannot widen: one removal, exact companions, no ambiguity. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1812';
export const tests = ['release/C206'];
export const title = 'a WIRE with companions has exactly one removal and unambiguous companions, and every other shape is refused';
export async function run() {
  const { judge } = await import(pathToFileURL(join(repo, 'engineering/release-management/05-src/wiring/wire-judge.mjs')).href);
  const T = '.github/workflows/old.yml', U = '.github/workflows/other.yml', A = '.github/workflows/a.yml';
  const BP = 'engineering/release-management/04-controls/CTL20-gate-verify-triggers/baseline.json';
  const HP = 'engineering/release-management/04-controls/CTL20-gate-verify-triggers/history.jsonl';
  const known = { roots: ['.github'], wirable: ['.github'], files: [], companions: [{ path: BP, shape: 'baseline-list' }, { path: HP, shape: 'history-line' }] };
  const oldH = '{"at":"x","change":"c","from":null,"to":3,"removed":[]}\n';
  const line = (removed, to) => `${JSON.stringify({ at: 'y', change: 'c', from: 3, to, removed })}\n`;
  const mk = (baseline) => ({ onMain: () => false, baseText: (p) => ({ [T]: 'OLD', [U]: 'OLD', [BP]: baseline, [HP]: oldH })[p], hash: (s) => `sha:${s}`, read: () => known });
  const pair = (target) => ({ kind: 'remove', source: 'retired/source', target, sha256: 'sha:OLD' });
  const gone = (path) => ({ path, removed: true });
  const base = JSON.stringify([A, U, T]);
  const goodB = { path: BP, text: JSON.stringify([A, U]) }, goodH = { path: HP, text: oldH + line([T], 2) };
  assert.equal(judge({ changed: [gone(T), goodB, goodH], pairs: [pair(T)], ...mk(base) }), true, 'the single removal with exact companions is accepted');
  assert.equal(judge({ changed: [gone(T), gone(U), { path: BP, text: JSON.stringify([A]) }, { path: HP, text: oldH + line([T, U], 1) }], pairs: [pair(T), pair(U)], ...mk(base) }), false, 'two removals with companions are accepted');
  assert.equal(judge({ changed: [gone(T), goodB, goodB, goodH], pairs: [pair(T)], ...mk(base) }), false, 'a companion path changed twice is accepted');
  assert.equal(judge({ changed: [gone(T), { path: BP, text: JSON.stringify([A, U]) }, { path: HP, text: oldH + line([T], 1) }], pairs: [pair(T)], ...mk(JSON.stringify([A, T, T, U])) }), false, 'a baseline that lists the target twice is accepted');
  assert.equal(judge({ changed: [gone(T), goodB, goodH], pairs: [pair(T)], ...mk('not json') }), false, 'an unparsable baseline is accepted');
  assert.equal(judge({ changed: [gone(T), goodB, { path: HP, text: oldH + 'not json\n' }], pairs: [pair(T)], ...mk(base) }), false, 'an unparsable history line is accepted');
  assert.equal(judge({ changed: [gone(T), goodB, goodH], pairs: [pair(T), { kind: 'copy', source: 's', target: BP, text: goodB.text }], ...mk(base) }), false, 'a companion that is also a declared copy target is accepted');
}
