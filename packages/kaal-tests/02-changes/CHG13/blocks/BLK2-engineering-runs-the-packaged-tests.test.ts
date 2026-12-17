/*---
id: TC708
guid: 7ef3a2d1-846f-4619-bce3-9897973faaa3
verifies: [3a9a16e0-d37c-4c94-ac69-391fadd5662d]
---*/
// Change Case: it lives in the Change, checks exactly the need of BLK2 and dies with this Change.
// Same pattern as BLK1 and PACKAGES TC78: it consumes a supplied Observer report and never launches the Observer.
// What it judges itself: the report is complete, the Engineering Case is GREEN with execution succeeded, the commit the report is bound to (KAAL_OBSERVED_COMMIT) holds that Case, and that commit is on main.
// Engineering's Case TC645 (CHG51) is the supplier: it reads the installed workflows as data and runs the real entry with the current TESTS, so it does not wait for CHG13.
// Repository-side only: not shipped, not part of dist, imports nothing from TESTS or Engineering.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SUPPLIER: string[] = ['ba092da4-e0e4-4dc6-b8fb-309d9de03c65']; // Engineering TC645 (CHG51 GAP3), on main since the CHG51 WIREs (#5023, #5036)
const REF = process.env.KAAL_BLOCK_REF || 'origin/main';
const git = (...args: string[]) => spawnSync('git', args, { encoding: 'utf8' });

test('BLK2: Engineering runs the packaged TESTS (its Case is GREEN in a complete report observed at a commit on main that holds it)', (context) => {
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
    const holds = git('grep', '-l', guid, commit, '--', ':(top)engineering');
    if (holds.error || (holds.status !== 0 && holds.status !== 1)) return context.todo(`UNKNOWN: cannot search ${commit}`);
    assert.ok(holds.status === 0 && holds.stdout.trim() !== '', `${guid} does not exist at the observed commit`);
  }
  const onRef = git('merge-base', '--is-ancestor', commit, REF);
  if (onRef.error || (onRef.status !== 0 && onRef.status !== 1)) return context.todo(`UNKNOWN: cannot compare ${commit} with ${REF}`);
  assert.equal(onRef.status, 0, `the observed commit ${commit} is not on ${REF}`);
});
