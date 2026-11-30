// Case change/T7037 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7037';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: a claim without a Case and a Case not observed RED first are findings';
const SOURCES = ['intent', 'functional', 'non-functional', 'architecture', 'operations', 'defects'];
const claim = (n, source = 'intent', extra = {}) => ({ id: `claim/${n}`, source, ...extra });
const kase = (n, c, red = true) => ({ id: `change/T${n}`, claim: `claim/${c}`, red });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  const none = judgeEntry({ claims: [claim(1), claim(2, 'defects')], cases: [kase(9001, 1)], accepted: [] });
  assert.deepEqual(kinds(none), ['claim-without-case']);
  assert.match(none.message, /claim\/2/);
  const green = judgeEntry({ claims: [claim(1)], cases: [kase(9001, 1, false)], accepted: [] });
  assert.deepEqual(kinds(green), ['case-not-red']);
  const one = judgeEntry({ claims: [claim(1)], cases: [kase(9001, 1, false), kase(9002, 1)], accepted: [] });
  assert.equal(one.verdict, 'PASS', 'one Case observed RED first is enough');
}
test(id, () => run());
