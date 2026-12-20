/*---
id: TC705
guid: 6c16b172-a1bf-41bd-929b-3ab981604cc2
verifies: [2a8b036c-b274-4489-84f7-954ef63b18f3]
---*/
// Change Case: it lives in the Change, checks exactly the need of BLK1 and dies with this Change.
// Same pattern as PACKAGES TC78 (CHG26 BLK3), no separate one: it consumes a supplied Observer report and never launches the Observer.
// What it judges itself: the report is complete, the supplier Case is GREEN with execution succeeded, the commit the report is bound to (KAAL_OBSERVED_COMMIT) holds that Case, and that commit is on main. A green report alone proves nothing.
// Missing, incomplete or unbound evidence is UNKNOWN (todo), never GREEN. A RED supplier Case, or a Case absent at the bound commit, is RED.
// Repository-side only: not shipped, not part of dist, imports nothing from TESTS or PACKAGES.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIER: string[] = ['b73c1fcf-c6a1-4e59-96a0-3f2ac44be7c9']; // PACKAGES TC80, the enduring Case that verifies REQ30 (CHG31, on main)
const REF = process.env.KAAL_BLOCK_REF || 'origin/main';
const git = (...args: string[]) => spawnSync('git', args, { encoding: 'utf8' });

test('BLK1: PACKAGES delivers a declared consumer AGENTS.md (its Case is GREEN in a complete report observed at a commit on main that holds it)', (context) => {
  if (SUPPLIER.length === 0) return context.todo('UNKNOWN: the supplier Case is not yet named');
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
    const holds = git('grep', '-l', guid, commit, '--', ':(top)packages/kaal-packages');
    if (holds.error || (holds.status !== 0 && holds.status !== 1)) return context.todo(`UNKNOWN: cannot search ${commit}`);
    assert.ok(holds.status === 0 && holds.stdout.trim() !== '', `${guid} does not exist at the observed commit`);
  }
  const onRef = git('merge-base', '--is-ancestor', commit, REF);
  if (onRef.error || (onRef.status !== 0 && onRef.status !== 1)) return context.todo(`UNKNOWN: cannot compare ${commit} with ${REF}`);
  assert.equal(onRef.status, 0, `the observed commit ${commit} is not on ${REF}`);
});
