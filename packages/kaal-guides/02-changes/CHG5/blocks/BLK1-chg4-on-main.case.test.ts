/*---
id: TC23
guid: c2d840f4-22bf-4821-ab41-143388ce9ec6
verifies: [f0545d73-d2b6-491b-be9d-4eb961a23c24]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// CHG4 is on main only if a supplied, complete Observer report shows the CHG4 command Case (TC12) GREEN AND that report
// is bound to a commit that is on main and holds CHG4. It never launches the Observer. A report is not trusted by being
// green: kaal-tests/observer@1 carries no commit, so the consumer supplies the commit it observed (KAAL_OBSERVED_COMMIT),
// and this Case checks that commit itself. Missing, incomplete or unbound evidence is UNKNOWN, never GREEN.
const TC12 = '0871dcf2-05a9-4041-b5d8-6b64432f4d41';
const TC12_FILE = 'packages/kaal-guides/11-requirements/test-cases/TC12-skill-validity.test.mjs';
const MAIN = process.env.KAAL_MAIN_REF || 'origin/main';

const git = (...args: string[]) => spawnSync('git', args, { encoding: 'utf8' });

test('BLK1: CHG4 is on main (TC12 is GREEN in a complete report observed at a commit on main that holds CHG4)', (context) => {
  const file = process.env.KAAL_OBSERVER_REPORT;
  const commit = process.env.KAAL_OBSERVED_COMMIT;
  if (!file) return context.todo('UNKNOWN: no Observer report supplied');
  if (!commit) return context.todo('UNKNOWN: the report is not bound to a commit (KAAL_OBSERVED_COMMIT)');

  let reports: any[];
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    reports = Array.isArray(parsed) ? parsed : [parsed];
  } catch { return context.todo('UNKNOWN: the Observer report cannot be read'); }
  const report = reports.find((r) => r?.schema === 'kaal-tests/observer@1' && TC12 in (r.cases ?? {}));
  if (!report || report.complete !== true || report.execution?.[TC12] !== 'succeeded') {
    return context.todo('UNKNOWN: the report holds no complete observation of TC12');
  }
  if (report.cases[TC12] === 'RED') assert.fail('TC12 is RED');
  if (report.cases[TC12] !== 'GREEN') return context.todo('UNKNOWN: TC12 is not GREEN in the report');

  // Provenance: the observed commit exists, is an ancestor of (or is) main, and its TC12 is the CHG4 command Case.
  const onMain = git('merge-base', '--is-ancestor', commit, MAIN);
  if (onMain.error || (onMain.status !== 0 && onMain.status !== 1)) return context.todo(`UNKNOWN: cannot compare ${commit} with ${MAIN}`);
  assert.equal(onMain.status, 0, `the observed commit ${commit} is not on ${MAIN}`);
  const tc12 = git('show', `${commit}:${TC12_FILE}`);
  if (tc12.status !== 0) assert.fail(`TC12 does not exist at the observed commit ${commit}`);
  assert.ok(tc12.stdout.includes(TC12) && tc12.stdout.includes("'verify', 'skill'"), 'TC12 at the observed commit is not the CHG4 command Case');
});
