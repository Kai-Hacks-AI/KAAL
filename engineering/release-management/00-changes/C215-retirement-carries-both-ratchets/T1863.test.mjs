// Case release/T1863 tests: release/C215. The delivery check lets the four declared companions travel with delivery. Executable draft: RED until the DO.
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
export const id = 'release/T1863';
export const tests = ['release/C215'];
export const title = 'the delivery rule does not report the declared companions of both ratchets and still reports a solution path';
export async function run() {
  const { check } = await import(pathToFileURL(join(repo, 'engineering/change-isolation/check.mjs')).href);
  const carried = ['.github/workflows/old.yml', P20.b, P20.h, P36.b, P36.h];
  const rule1 = (paths) => check(paths, {}).filter((x) => /github/i.test(String(x.rule ?? x.message ?? x)) && !/delivery/i.test(String(x.rule ?? x.message ?? x)));
  const named = (v, p) => v.some((x) => String(x.message ?? x).includes(p));
  const v = check(carried, {});
  for (const p of [P20.b, P20.h, P36.b, P36.h]) assert.equal(named(v, p), false, `the declared companion ${p} is reported as a solution path`);
  const w = check([...carried, 'engineering/x/other.md'], {});
  assert.equal(named(w, 'engineering/x/other.md'), true, 'a solution path beside delivery and companions is not reported');
  assert.ok(rule1);
}
