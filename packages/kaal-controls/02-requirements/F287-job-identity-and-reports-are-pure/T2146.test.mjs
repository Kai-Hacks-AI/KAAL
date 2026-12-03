// Case controls/T2146 tests: controls/F287
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2146';
export const tests = ['controls/F287'];
export const title = 'the common library validates a Run and compares Runs by equivalence (Job Definition identity and revision, Work identity and revision, parameters), never by their own identity, and performs nothing: it imports nothing, reaches no file, process or network, names no platform, performer or strategy, and judges no ledger';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/lib/job.mjs');
  assert.ok(existsSync(file), 'job.mjs is absent');
  const m = await import(pathToFileURL(file).href);
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /^\s*import\s|\bimport\s*\(|\brequire\s*\(/m, 'the module imports something');
  assert.doesNotMatch(src, /\b(process|fetch|XMLHttpRequest|Deno|Bun)\b|node:/, 'the module reaches the environment');
  assert.doesNotMatch(src, /github|gitlab|pull.?request|promotion|\bsync\b|collector|slack|teams|channel|thread|document|human|agent|program|approve|inspect|dispatch|merge|execute/i, 'the module names a platform, a performer or a strategy');
  assert.equal(typeof m.jobState, 'undefined', 'the library judges a ledger');
  const { validRun, equivalent } = m;
  const run = (o = {}) => ({ id: 'run-1', definition: { id: 'd1', revision: 'v1' }, work: { id: 'w1', revision: 'r2' }, parameters: 'p', ...o });
  assert.equal(validRun(run()), true); assert.equal(validRun(run({ parameters: '' })), true, 'a Run with no parameters is a Run');
  for (const bad of [null, undefined, 'x', {}, run({ id: '' }), run({ id: undefined }), run({ definition: undefined }), run({ definition: { id: 'd1' } }), run({ definition: { id: '', revision: 'v1' } }), run({ work: { id: 'w1' } }), run({ work: { id: '', revision: 'r2' } }), run({ work: { id: 'w1', revision: 2 } }), run({ parameters: 7 }), run({ parameters: undefined })]) assert.equal(validRun(bad), false, JSON.stringify(bad));
  assert.equal(equivalent(run(), run()), true);
  assert.equal(equivalent(run(), run({ id: 'run-2' })), true, 'equivalence is not identity: two Runs with their own identities can be equivalent');
  for (const other of [run({ definition: { id: 'd2', revision: 'v1' } }), run({ definition: { id: 'd1', revision: 'v2' } }), run({ work: { id: 'w9', revision: 'r2' } }), run({ work: { id: 'w1', revision: 'r3' } }), run({ parameters: 'q' })]) assert.equal(equivalent(run(), other), false, JSON.stringify(other));
  assert.equal(equivalent(run({ id: '' }), run({ id: '' })), false, 'two invalid Runs are not equivalent');
  for (const [id, rev] of [['kaal#3600', 'f00d'], ['C04/p1711.0001', '2026-12-01T20:00'], ['doc:9aZ', 'v16']]) assert.equal(equivalent(run({ work: { id, revision: rev } }), run({ work: { id, revision: rev } })), true);
  const a = run(), b = run({ id: 'run-2' }); const before = JSON.stringify([a, b]); equivalent(a, b); validRun(a); assert.equal(JSON.stringify([a, b]), before, 'an input was changed');
}
