// Case controls/T2127 tests: controls/F280
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2127';
export const tests = ['controls/F280'];
export const title = 'approval is decided only from a PASS authorization bound to this exact Work and revision; FAIL, UNKNOWN, missing, malformed, stale and unrelated never authorize';
const W = { id: 'w1', revision: 'r2' };
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/approve.mjs');
  assert.ok(existsSync(file), 'approve.mjs is absent');
  const { decideApprove } = await import(pathToFileURL(file).href);
  const d = (authorization, work = W) => decideApprove({ work, authorization, approved: [] });
  const a = (verdict, work = W) => ({ work, verdict });
  const go = d(a('PASS'));
  assert.equal(go.act, 'approve'); assert.deepEqual(go.work, W); assert.equal(go.cause, null);
  const no = (r, cause) => { assert.equal(r.act, 'no-act'); assert.equal(r.cause, cause); };
  no(d(a('FAIL')), 'refused');
  no(d(a('UNKNOWN')), 'unknown');
  no(d(a('MAYBE')), 'unknown');
  no(d(undefined), 'unknown');
  no(d({ verdict: 'PASS' }), 'unknown');
  no(d(a('PASS', { id: 'w1', revision: 'r1' })), 'stale');
  no(d(a('PASS', { id: 'other', revision: 'r2' })), 'unknown');
  for (const bad of [null, {}, { id: 'w1' }, { revision: 'r2' }, { id: '', revision: 'r2' }, { id: 'w1', revision: 3 }]) no(d(a('PASS'), bad), 'unknown');
}
