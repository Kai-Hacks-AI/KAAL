// Case controls/T2135 tests: controls/F283
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2135';
export const tests = ['controls/F283'];
export const title = 'inspection is decided only from a PASS authorization bound to an equivalent Job Run (Job Definition, Work, revision and parameters); FAIL, UNKNOWN, missing, malformed, stale and unrelated never authorize';
const run0 = (o = {}) => ({ id: 'run-1', definition: { id: 'd1', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'scope=all', ...o });
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/inspect.mjs');
  assert.ok(existsSync(file), 'inspect.mjs is absent');
  const { decideInspect } = await import(pathToFileURL(file).href);
  const R = run0();
  const d = (authorization, r = R) => decideInspect({ run: r, authorization });
  const a = (verdict, r = R) => ({ run: r, verdict });
  const go = d(a('PASS'));
  assert.equal(go.act, 'inspect'); assert.deepEqual(go.run, R); assert.equal(go.cause, null);
  assert.equal(d(a('PASS', run0({ parameters: '' })), run0({ parameters: '' })).act, 'inspect', 'a Run with no parameters is a Run');
  const no = (r, cause) => { assert.equal(r.act, 'no-act'); assert.equal(r.cause, cause); };
  no(d(a('FAIL')), 'refused');
  no(d(a('UNKNOWN')), 'unknown');
  no(d(a('MAYBE')), 'unknown');
  no(d(undefined), 'unknown');
  no(d({ verdict: 'PASS' }), 'unknown');
  no(d(a('PASS', run0({ work: { id: 'w1', revision: 'r1' } }))), 'stale');
  no(d(a('PASS', run0({ work: { id: 'other', revision: 'r2' } }))), 'unknown');
  no(d(a('PASS', run0({ parameters: 'scope=part' }))), 'unknown');
  for (const bad of [null, {}, { work: R.work }, { id: 'x', work: R.work, parameters: '' }, run0({ id: '' }), run0({ definition: undefined }), run0({ definition: { id: 'd1' } }), run0({ work: { id: 'w1', revision: 3 } }), run0({ parameters: 7 })]) no(d(a('PASS'), bad), 'unknown');
}
