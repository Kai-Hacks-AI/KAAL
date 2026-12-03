// Case change/T2196 tests: change/G30
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeClosure, judgeCollectorCompletion } from '../../lib/closure.mjs';
export const id = 'change/T2196';
export const tests = ['change/G30'];
export const closes = ['change/G30'];
export const title = 'Collector completed needs a governed Change list, the closed obligation set and per-obligation evidence; SYNC freshness is out of scope; any gap is UNKNOWN';
const names = ['C1.md', 'act.md', 'T1.test.mjs', 'planned-red.json', 'evidence.md'];
const act = { 'enduring-verified': { evidence: [{ case: 'T1' }] }, 'records-kept': { evidence: [{ record: 'act.md' }, { record: 'evidence.md' }] }, 'register-empty': { evidence: [{ record: 'planned-red.json' }] } };
const change = (id, o = act) => ({ id, folder: { names, scope: ['change/I1'], declaredRecords: ['act.md', 'evidence.md'], results: [{ case: 'T1', claims: ['change/I1'], result: 'pass' }], records: { 'act.md': { obligations: o }, 'planned-red.json': { entries: [] } } } });
const changes = [change('C1'), change('C2')];
const rec = (over = {}) => ({ changes: ['C1', 'C2'], obligations: [{ obligation: 'all-changes-act-completed', evidence: ['C1', 'C2'] }, { obligation: 'change-list-governed', evidence: ['collector-folders'] }], ...over });
const input = (over = {}) => ({ collector: rec(), collectorChangeFolders: ['C1', 'C2'], changes, ...over });
export function run() {
  const ok = judgeCollectorCompletion(input());
  assert.equal(ok.verdict, 'PASS');
  assert.equal(ok.collectorCompleted, true);
  const unknown = [
    { changes },
    input({ collector: rec({ obligations: [] }) }),
    input({ collector: rec({ obligations: [{ obligation: 'change-list-governed', evidence: ['collector-folders'] }] }) }),
    input({ collector: rec({ obligations: [...rec().obligations, { obligation: 'sync-ready', evidence: ['evidence.md'] }] }) }),
    input({ collector: rec({ changes: ['C1'] }) }),
    input({ collector: rec({ changes: ['C1', 'C2', 'C3'] }) }),
    input({ collectorChangeFolders: ['C1', 'C2', 'C3'] }),
    input({ collectorChangeFolders: undefined }),
    input({ changes: [changes[0], change('C2', {})] }),
    input({ changes: [changes[0]] }),
  ];
  for (const r of unknown) { assert.equal(r.verdict, 'UNKNOWN'); assert.notEqual(r.collectorCompleted, true); assert.ok(r.message.length > 0); }
  assert.ok(/Collector record/.test(judgeCollectorCompletion({ changes }).message));
  assert.ok(judgeCollectorCompletion(input({ collector: rec({ obligations: [...rec().obligations, { obligation: 'sync-ready', evidence: ['evidence.md'] }] }) })).findings.some((f) => f.kind === 'obligation-out-of-scope'));
  assert.equal(judgeClosure({ folder: changes[0].folder }).applies, false, 'a Change with ACT completed is cold');
}
test(id, () => run());
