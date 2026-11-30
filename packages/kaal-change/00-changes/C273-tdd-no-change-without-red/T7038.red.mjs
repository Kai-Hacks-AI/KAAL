// Case change/T7038 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7038';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: a refactoring or a tidying is not exempt, it needs a claim and a Case RED against the present state';
const SOURCES = ['intent', 'functional', 'non-functional', 'architecture', 'operations', 'defects'];
const claim = (n, source = 'intent', extra = {}) => ({ id: `claim/${n}`, source, ...extra });
const kase = (n, c, red = true) => ({ id: `change/T${n}`, claim: `claim/${c}`, red });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const tidy = (cases) => judgeEntry({ claims: [claim(1, 'architecture')], cases, accepted: [] });
  assert.equal(tidy([kase(9001, 1)]).verdict, 'PASS');
  assert.deepEqual(kinds(tidy([])), ['claim-without-case']);
  assert.deepEqual(kinds(tidy([kase(9001, 1, false)])), ['case-not-red']);
  assert.deepEqual(kinds(judgeEntry({ claims: [], cases: [kase(9001, 1)], accepted: [] })), ['no-claim']);
}
test(id, () => run());
