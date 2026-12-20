/*---
id: TC78
guid: 7407c4dc-e684-42bd-8498-73fca790930a
verifies: [fcc1252d-a9cc-4346-8ff1-b8da886534c7]
---*/
// Consumes a supplied Observer report for Engineering CHG48's Case; never launches the Observer.
// A green report alone proves nothing: it must be complete and bound (KAAL_OBSERVED_COMMIT) to a commit on main that holds the Case.
// Missing, incomplete or unbound evidence is UNKNOWN, never GREEN.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIER = ['cf7ce190-70e2-4999-b627-a6cdb20cd92c'];
const REF = process.env.KAAL_BLOCK_REF || 'origin/main';
const git = (...args: string[]) => spawnSync('git', args, { encoding: 'utf8' });

test('TC78 verifies CHG26/BLK3: Engineering CHG48 is delivered (its Case is GREEN in a complete report observed at a commit on main that holds it)', (context) => {
  const file = process.env.KAAL_OBSERVER_REPORT;
  const commit = process.env.KAAL_OBSERVED_COMMIT;
  if (!file) return context.todo('UNKNOWN: no Observer report supplied');
  if (!commit) return context.todo('UNKNOWN: the report is not bound to a commit (KAAL_OBSERVED_COMMIT)');
  let reports: any[];
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    reports = Array.isArray(parsed) ? parsed : [parsed];
  } catch { return context.todo('UNKNOWN: the Observer report cannot be read'); }
  for (const guid of SUPPLIER) {
    const report = reports.find((r) => r?.schema === 'kaal-tests/observer@1' && guid in (r.cases ?? {}));
    if (!report || report.complete !== true || report.execution?.[guid] !== 'succeeded') return context.todo(`UNKNOWN: the report holds no complete observation of ${guid}`);
    if (report.cases[guid] === 'RED') assert.fail(`${guid} is RED`);
    if (report.cases[guid] !== 'GREEN') return context.todo(`UNKNOWN: ${guid} is not GREEN in the report`);
    const holds = git('grep', '-l', guid, commit, '--', ':(top)engineering');
    if (holds.error || (holds.status !== 0 && holds.status !== 1)) return context.todo(`UNKNOWN: cannot search ${commit}`);
    assert.ok(holds.status === 0 && holds.stdout.trim() !== '', `${guid} does not exist at the observed commit`);
  }
  const onRef = git('merge-base', '--is-ancestor', commit, REF);
  if (onRef.error || (onRef.status !== 0 && onRef.status !== 1)) return context.todo(`UNKNOWN: cannot compare ${commit} with ${REF}`);
  assert.equal(onRef.status, 0, `the observed commit ${commit} is not on ${REF}`);
});
