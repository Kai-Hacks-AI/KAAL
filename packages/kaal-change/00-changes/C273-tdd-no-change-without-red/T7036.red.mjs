// Case change/T7036 tests: change/G25
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeEntry } from '../../lib/entry.mjs';
export const id = 'change/T7036';
export const tests = ['change/G25'];
export const closes = ['change/G25'];
export const title = 'entry: no claim or a claim of an unknown source is a finding, and facts that are not lists are UNKNOWN';
const SOURCES = ['intent', 'functional', 'non-functional', 'architecture', 'operations', 'defects'];
const claim = (n, source = 'intent', extra = {}) => ({ id: `claim/${n}`, source, ...extra });
const kase = (n, c, red = true) => ({ id: `change/T${n}`, claim: `claim/${c}`, red });
const kinds = (r) => r.findings.map((f) => f.kind);
export function run() {
  assert.deepEqual(kinds(judgeEntry({ claims: [], cases: [], accepted: [] })), ['no-claim']);
  const bad = judgeEntry({ claims: [claim(1, 'whim')], cases: [kase(9001, 1)], accepted: [] });
  assert.equal(bad.verdict, 'FAIL');
  assert.deepEqual(kinds(bad), ['unknown-source']);
  for (const facts of [{}, { claims: 'x', cases: [], accepted: [] }, { claims: [], cases: null, accepted: [] }, { claims: [{ source: 'intent' }], cases: [], accepted: [] }]) {
    const r = judgeEntry(facts);
    assert.equal(r.verdict, 'UNKNOWN');
    assert.ok(r.message.length > 0, 'no cause');
  }
  assert.equal(judgeEntry().verdict, 'UNKNOWN');
}
test(id, () => run());
