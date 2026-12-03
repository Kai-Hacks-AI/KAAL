// Case change/T2195 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeClosure } from '../../lib/closure.mjs';
export const id = 'change/T2195';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'ACT completed is judged from the ACT record content, never from act.md presence, a diff or a pull request: act.md alone is act-incomplete and missing evidence is UNKNOWN';
const rec = (o) => ({ folder: { names: ['C1.md', 'act.md'], records: { 'act.md': o } } });
export function run() {
  const done = judgeClosure(rec({ enduringVerified: true, recordsKept: true, plannedRedEmpty: true }));
  assert.equal(done.verdict, 'PASS');
  assert.equal(done.actCompleted, true);
  const bare = judgeClosure({ folder: { names: ['C1.md', 'act.md'], records: { 'act.md': {} } } });
  assert.ok(bare.findings.some((f) => f.kind === 'act-incomplete'));
  assert.notEqual(bare.actCompleted, true);
  for (const r of [judgeClosure({}), judgeClosure({ folder: null }), judgeClosure({ folder: { names: 'x' } }), judgeClosure(rec({ enduringVerified: true })), judgeClosure({ base: { hasAct: false }, head: { hasAct: true } })]) {
    assert.equal(r.verdict, 'UNKNOWN');
    assert.notEqual(r.actCompleted, true);
    assert.ok(r.message.length > 0, 'names the missing evidence');
  }
}
test(id, () => run());
