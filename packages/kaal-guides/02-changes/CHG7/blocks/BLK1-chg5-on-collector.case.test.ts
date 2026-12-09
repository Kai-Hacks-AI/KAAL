/*---
id: TC32
guid: 32c46489-4ab8-4567-a5fc-8f8ca281a681
verifies: [4e879dc1-b508-4a31-a5fe-263b49a062f2]
---*/
// Consumes a supplied Observer report for CHG5's target Case TC19; never launches the Observer.
// A green report alone proves nothing: the report must be complete and bound (KAAL_OBSERVED_COMMIT) to a commit on the CHG5 collector that holds the Case.
// Missing, incomplete or unbound evidence is UNKNOWN, never GREEN.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const TC19 = '3def5797-4f15-4fab-9e10-b80baa86c0bb';
// Stacked on the CHG5 collector (Kai, 8 December): the observed commit must be on it. KAAL_BLOCK_REF names another ref.
const REF = process.env.KAAL_BLOCK_REF || 'origin/kaal/engineering/kaal-guides-typescript-collector';
const git = (...args: string[]) => spawnSync('git', args, { encoding: 'utf8' });

test('BLK1: CHG5 is on its collector (TC19 is GREEN in a complete report observed at a commit on that collector that holds it)', (context) => {
  const file = process.env.KAAL_OBSERVER_REPORT;
  const commit = process.env.KAAL_OBSERVED_COMMIT;
  if (!file) return context.todo('UNKNOWN: no Observer report supplied');
  if (!commit) return context.todo('UNKNOWN: the report is not bound to a commit (KAAL_OBSERVED_COMMIT)');
  let reports: any[];
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    reports = Array.isArray(parsed) ? parsed : [parsed];
  } catch { return context.todo('UNKNOWN: the Observer report cannot be read'); }
  const report = reports.find((r) => r?.schema === 'kaal-tests/observer@1' && TC19 in (r.cases ?? {}));
  if (!report || report.complete !== true || report.execution?.[TC19] !== 'succeeded') return context.todo('UNKNOWN: the report holds no complete observation of TC19');
  if (report.cases[TC19] === 'RED') assert.fail('TC19 is RED');
  if (report.cases[TC19] !== 'GREEN') return context.todo('UNKNOWN: TC19 is not GREEN in the report');
  const onRef = git('merge-base', '--is-ancestor', commit, REF);
  if (onRef.error || (onRef.status !== 0 && onRef.status !== 1)) return context.todo(`UNKNOWN: cannot compare ${commit} with ${REF}`);
  assert.equal(onRef.status, 0, `the observed commit ${commit} is not on ${REF}`);
  const holds = git('grep', '-l', TC19, commit, '--', ':(top)packages/kaal-guides');
  assert.ok(holds.status === 0 && holds.stdout.trim() !== '', 'TC19 does not exist at the observed commit');
});
