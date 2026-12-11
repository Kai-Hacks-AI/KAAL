/*---
id: TC47
guid: 93ff2c30-763e-44ad-8733-3b128a2d3b2c
verifies: [64d2df04-010e-4136-878a-13c752322ef8]
---*/
// Consumes a supplied Observer report for PACKAGES CHG28's Cases; never launches the Observer.
// A green report alone proves nothing: it must be complete and bound (KAAL_OBSERVED_COMMIT) to a commit on main that holds the Cases.
// Missing, incomplete or unbound evidence is UNKNOWN, never GREEN.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIER = ['ccfdf98d-9d7f-44f4-91bd-34c12f5069d7', '0c5e7e87-2873-488d-8f1f-91c7e534661b'];
const REF = process.env.KAAL_BLOCK_REF || 'origin/main';
const git = (...args: string[]) => spawnSync('git', args, { encoding: 'utf8' });

test('BLK2: PACKAGES CHG28 is delivered (its Cases are GREEN in a complete report observed at a commit on main that holds them)', (context) => {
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
