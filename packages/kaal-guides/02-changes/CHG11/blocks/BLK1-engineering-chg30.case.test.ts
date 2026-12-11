/*---
id: TC46
guid: beb8768d-8b3d-4948-b7fc-3d2e57d07d11
verifies: [fb27e1c0-5480-4f69-a16b-833d0be4cf4b]
---*/
// Consumes a supplied Observer report for Engineering CHG30's Cases; never launches the Observer.
// A green report alone proves nothing: it must be complete and bound (KAAL_OBSERVED_COMMIT) to a commit on main that holds the Cases.
// Missing, incomplete or unbound evidence is UNKNOWN, never GREEN.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIER = ['03278c7a-bfcb-4a71-b6ba-e2c46e3adbae', '4b8b3e06-4255-4506-b224-d852f2b3b1db'];
const REF = process.env.KAAL_BLOCK_REF || 'origin/main';
const git = (...args: string[]) => spawnSync('git', args, { encoding: 'utf8' });

test('BLK1: Engineering CHG30 is delivered (its Cases are GREEN in a complete report observed at a commit on main that holds them)', (context) => {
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
    const holds = git('grep', '-l', guid, commit, '--', ':(top)engineering', ':(top)packages');
    if (holds.error || (holds.status !== 0 && holds.status !== 1)) return context.todo(`UNKNOWN: cannot search ${commit}`);
    assert.ok(holds.status === 0 && holds.stdout.trim() !== '', `${guid} does not exist at the observed commit`);
  }
  const onRef = git('merge-base', '--is-ancestor', commit, REF);
  if (onRef.error || (onRef.status !== 0 && onRef.status !== 1)) return context.todo(`UNKNOWN: cannot compare ${commit} with ${REF}`);
  assert.equal(onRef.status, 0, `the observed commit ${commit} is not on ${REF}`);
});
