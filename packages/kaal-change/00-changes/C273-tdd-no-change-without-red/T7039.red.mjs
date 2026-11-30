// Case change/T7039 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7039';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: an existing debt passes only with its accepted entry';
const SOURCES = ['intent', 'functional', 'non-functional', 'architecture', 'operations', 'defects'];
const claim = (n, source = 'intent', extra = {}) => ({ id: `claim/${n}`, source, ...extra });
const kase = (n, c, red = true) => ({ id: `change/T${n}`, claim: `claim/${c}`, red });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const debt = claim(1, 'architecture', { debt: true });
  const ok = judgeEntry({ claims: [debt], cases: [kase(9001, 1)], accepted: ['claim/1'] });
  assert.equal(ok.verdict, 'PASS');
  const missing = judgeEntry({ claims: [debt], cases: [kase(9001, 1)], accepted: [] });
  assert.deepEqual(kinds(missing), ['debt-not-accepted']);
  const sorted = judgeEntry({ claims: [debt, claim(2, 'whim')], cases: [], accepted: [] });
  const keys = sorted.findings.map((f) => `${f.kind}:${f.claim}`);
  assert.deepEqual(keys, [...keys].sort(), 'findings are not sorted');
}
test(id, () => run());
