// Case change/T7035 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7035';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: a PLAN with a claim of every known source, each with a Case observed RED first, passes';
const SOURCES = ['intent', 'functional', 'non-functional', 'architecture', 'operations', 'defects'];
const claim = (n, source = 'intent', extra = {}) => ({ id: `claim/${n}`, source, ...extra });
const kase = (n, c, red = true) => ({ id: `change/T${n}`, claim: `claim/${c}`, red });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const claims = SOURCES.map((s, i) => claim(i, s));
  const cases = SOURCES.map((_, i) => kase(9000 + i, i));
  const r = judgeEntry({ claims, cases, accepted: [] });
  assert.equal(r.verdict, 'PASS');
  assert.deepEqual(r.findings, []);
  assert.equal(r.applies, true);
}
test(id, () => run());
