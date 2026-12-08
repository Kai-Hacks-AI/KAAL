/*---
id: TC25
guid: 92e28c46-9647-4b04-b83c-b59c108c4af2
verifies: [caeadead-94e1-462f-a0ae-4158048ba483]
---*/
// Consumes a supplied Observer report for SHARES' verify-result Case; never launches the Observer.
// A green report alone proves nothing: the report must be complete and bound to a commit on the supplier ref that holds the Case.
// Missing, incomplete or unbound evidence is UNKNOWN, never GREEN.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const SHARES_VERIFY_RESULT_CASE = '85e0a8a4-c536-487d-a998-629bfa91f4ca'; // TC320
const REF = process.env.KAAL_SUPPLIER_REF || 'origin/main';
const git = (...args) => spawnSync('git', args, { encoding: 'utf8' });

test('BLK1: SHARES delivers verify result (its Case is GREEN in a complete report observed at a commit on the supplier ref)', (context) => {
  const file = process.env.KAAL_OBSERVER_REPORT;
  const commit = process.env.KAAL_OBSERVED_COMMIT;
  if (!file) return context.todo('UNKNOWN: no Observer report supplied');
  if (!commit) return context.todo('UNKNOWN: the report is not bound to a commit (KAAL_OBSERVED_COMMIT)');
  let reports;
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    reports = Array.isArray(parsed) ? parsed : [parsed];
  } catch { return context.todo('UNKNOWN: the Observer report cannot be read'); }
  const guid = SHARES_VERIFY_RESULT_CASE;
  const report = reports.find((r) => r?.schema === 'kaal-tests/observer@1' && guid in (r.cases ?? {}));
  if (!report || report.complete !== true || report.execution?.[guid] !== 'succeeded') return context.todo('UNKNOWN: the report holds no complete observation of the SHARES verify-result Case');
  if (report.cases[guid] === 'RED') assert.fail('the SHARES verify-result Case is RED');
  if (report.cases[guid] !== 'GREEN') return context.todo('UNKNOWN: the SHARES verify-result Case is not GREEN in the report');
  const onRef = git('merge-base', '--is-ancestor', commit, REF);
  if (onRef.error || (onRef.status !== 0 && onRef.status !== 1)) return context.todo('UNKNOWN: cannot compare ' + commit + ' with ' + REF);
  assert.equal(onRef.status, 0, 'the observed commit ' + commit + ' is not on ' + REF);
  const holds = git('grep', '-l', guid, commit, '--', ':(top)packages/kaal-shares');
  assert.ok(holds.status === 0 && holds.stdout.trim() !== '', 'the SHARES verify-result Case does not exist at the observed commit');
});
