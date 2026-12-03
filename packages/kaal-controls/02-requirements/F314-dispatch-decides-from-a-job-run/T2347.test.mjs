// Case controls/T2347 tests: controls/F314
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2347';
export const tests = ['controls/F314'];
export const title = 'decideDispatchRun answers dispatch only for a PASS bound to an equivalent Run, refuses a FAIL, calls another revision of the Work stale, never authorizes on a missing, malformed, unrelated or UNKNOWN authorization or an invalid Run, reads no record of handovers, answers with exactly act, run and cause, and the module imports only ./job.mjs and performs nothing';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/dispatch-run.mjs');
  assert.ok(existsSync(file), 'dispatch-run.mjs is absent');
  const src = readFileSync(file, 'utf8');
  const imports = [...src.matchAll(/^\s*import\s[^;]*?from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  assert.deepEqual(imports, ['./job.mjs'], 'it imports something besides ./job.mjs');
  assert.doesNotMatch(src, /\bimport\s*\(|\brequire\s*\(/, 'a dynamic import');
  assert.doesNotMatch(src, /\b(process|fetch|XMLHttpRequest|Deno|Bun)\b|node:/, 'the module reaches the environment');
  assert.doesNotMatch(src, /github|gitlab|pull.?request|slack|teams|jira/i, 'the module names a platform');
  const { decideDispatchRun } = await import(pathToFileURL(file).href);
  const run = (o = {}) => ({ id: 'run-1', definition: { id: 'dispatch-def', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'p@a', ...o });
  const auth = (r, verdict = 'PASS') => ({ run: r, verdict });
  const yes = decideDispatchRun({ run: run(), authorization: auth(run({ id: 'run-0' })) });
  assert.deepEqual(yes, { act: 'dispatch', run: run(), cause: null }, 'equivalence is not identity'); assert.deepEqual(Object.keys(yes).sort(), ['act', 'cause', 'run']);
  const d = (r, a) => decideDispatchRun({ run: r, authorization: a });
  assert.equal(d(run(), auth(run(), 'FAIL')).cause, 'refused'); assert.equal(d(run(), auth(run(), 'FAIL')).act, 'no-act');
  assert.equal(d(run(), auth(run({ work: { id: 'w1', revision: 'r3' } }))).cause, 'stale');
  for (const other of [run({ definition: { id: 'other', revision: 'v1' } }), run({ definition: { id: 'dispatch-def', revision: 'v2' } }), run({ work: { id: 'w9', revision: 'r2' } }), run({ parameters: 'p@b' })]) assert.equal(d(run(), auth(other)).cause, 'unknown', JSON.stringify(other));
  for (const bad of [undefined, null, {}, { run: run() }, auth(run(), 'UNKNOWN'), auth(run(), 'MAYBE'), auth({ id: '' }), auth(undefined)]) { const r = d(run(), bad); assert.equal(r.act, 'no-act', JSON.stringify(bad)); assert.equal(r.cause, 'unknown'); }
  for (const badRun of [undefined, null, {}, run({ id: '' }), run({ parameters: 7 })]) assert.equal(d(badRun, auth(run())).cause, 'unknown');
  assert.equal(decideDispatchRun().act, 'no-act'); assert.equal(decideDispatchRun({}).cause, 'unknown');
  assert.equal(decideDispatchRun({ run: run(), authorization: auth(run()), dispatched: [{ from: { id: 'p', revision: 'a' }, to: { id: 'w1', revision: 'r2' } }] }).act, 'dispatch', 'a record of handovers is not read');
  const a = run(), z = auth(run()); const before = JSON.stringify([a, z]); d(a, z); assert.equal(JSON.stringify([a, z]), before, 'an input was changed');
  assert.deepEqual(d(a, z), d(a, z));
}
