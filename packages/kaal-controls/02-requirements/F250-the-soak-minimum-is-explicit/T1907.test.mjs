// Case controls/T1907 tests: controls/F250
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const STAMP = join(pkg, 'skills/kaal-controls/scripts/stamp.mjs');
export const id = 'controls/T1907';
export const tests = ['controls/F250'];
export const title = 'soakProven is true only when an earlier run did not apply and gave a verdict that is not UNKNOWN, and is no proof for no run, a run that applied, an unknown applied, no verdict or an UNKNOWN verdict';
const r = (verdict, applied, blocked = null, run = 'r') => ({ run, verdict, applied, blocked });
export async function run() {
  assert.ok(existsSync(STAMP), 'scripts/stamp.mjs is absent');
  const m = await import(pathToFileURL(STAMP).href);
  assert.equal(typeof m.soakProven, 'function', 'stamp.mjs exports no soakProven');
  const { soakProven } = m;
  for (const v of ['PASS', 'REPORT', 'FAIL']) assert.equal(soakProven([r(v, false)]), true, `an advisory run with ${v} was no proof`);
  assert.equal(soakProven([r('PASS', true), r('FAIL', false)]), true, 'an advisory run after another run was no proof');
  assert.equal(soakProven([r('FAIL', false), r('PASS', true)]), true, 'an advisory run before another run was no proof');
  assert.equal(soakProven([]), false, 'no run at all was proof');
  assert.equal(soakProven([r('PASS', true)]), false, 'a run that applied was proof');
  assert.equal(soakProven([r('PASS', null)]), false, 'a run whose application is unknown was proof');
  assert.equal(soakProven([r(null, false)]), false, 'an advisory run with no verdict was proof');
  assert.equal(soakProven([r('UNKNOWN', false)]), false, 'an advisory run with an UNKNOWN verdict was proof');
  assert.equal(soakProven([r('UNKNOWN', false), r(null, false), r('PASS', true)]), false, 'unproven runs together were proof');
  for (const bad of [undefined, null, 'x', [{ run: 'r' }], [r('PASS', 'no')], [r('MAYBE', false)], [null]]) assert.throws(() => soakProven(bad), /soakProven/, `${JSON.stringify(bad)} was not refused`);
  // distinct revisions are not counted: the minimum is one proof, and a second adds nothing.
  assert.equal(soakProven([r('PASS', false, null, 'a'), r('PASS', false, null, 'a')]), true);
}
