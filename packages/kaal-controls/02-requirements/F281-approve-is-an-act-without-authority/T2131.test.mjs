// Case controls/T2131 tests: controls/F281
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2131';
export const tests = ['controls/F281'];
export const title = 'the approval decision depends on the Work only as opaque text and on no performer: ids from a Git host, a chat tool and a document tool give the same decisions, consumer policy is not read, and the module names no platform or performer';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/approve.mjs');
  assert.ok(existsSync(file), 'approve.mjs is absent');
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /github|gitlab|pull.?request|promotion|\bsync\b|collector|slack|teams|channel|thread|document|human|agent|program/i, 'the module names a platform, a KAAL object or a performer');
  const { decideApprove } = await import(pathToFileURL(file).href);
  const w = { id: 'w', revision: 'r' };
  const base = { work: w, authorization: { work: w, verdict: 'PASS' }, approved: [] };
  const policy = { criteria: ['A'], entitled: [], author: 'x', approver: 'x', priority: 0, capacity: 0, judgements: [{ control: 'A', work: w, verdict: 'FAIL' }] };
  assert.deepEqual(decideApprove({ ...base, ...policy }), decideApprove(base), 'decideApprove reads consumer policy');
  const rows = [['PASS', 'approve'], ['FAIL', 'no-act'], ['UNKNOWN', 'no-act']];
  const ids = [['kaal#3600', 'f00d'], ['C04/p1711.0001', '2026-12-01T20:00'], ['doc:9aZ', 'v16']];
  for (const [wid, rev] of ids) for (const [verdict, act] of rows) {
    const work = { id: wid, revision: rev };
    assert.equal(decideApprove({ work, authorization: { work, verdict }, approved: [] }).act, act, `${wid}: ${verdict}`);
  }
}
