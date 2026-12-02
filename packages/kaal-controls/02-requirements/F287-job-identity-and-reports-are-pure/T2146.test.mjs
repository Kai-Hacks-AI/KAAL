// Case controls/T2146 tests: controls/F287
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2146';
export const tests = ['controls/F287'];
export const title = 'the common library validates a Job and compares Jobs only by Work id, revision and parameters as opaque text, and performs nothing: it imports nothing, reaches no file, process or network, and names no platform, performer or policy';
export async function run() {
  const file = join(pkg, 'skills/kaal-controls/scripts/job.mjs');
  assert.ok(existsSync(file), 'job.mjs is absent');
  const m = await import(pathToFileURL(file).href);
  const src = readFileSync(file, 'utf8');
  assert.doesNotMatch(src, /^\s*import\s|\bimport\s*\(|\brequire\s*\(/m, 'the module imports something');
  assert.doesNotMatch(src, /\b(process|fetch|XMLHttpRequest|Deno|Bun)\b|node:/, 'the module reaches the environment');
  assert.doesNotMatch(src, /github|gitlab|pull.?request|promotion|\bsync\b|collector|slack|teams|channel|thread|document|human|agent|program|approve|inspect|dispatch|merge|execute/i, 'the module names a platform, a performer or a strategy');
  const { validJob, sameJob } = m;
  const job = (id = 'w1', revision = 'r2', parameters = 'p') => ({ work: { id, revision }, parameters });
  assert.equal(validJob(job()), true); assert.equal(validJob(job('w1', 'r2', '')), true, 'a Job with no parameters is a Job');
  for (const bad of [null, undefined, 'x', {}, { work: { id: 'w1', revision: 'r2' } }, { parameters: '' }, job('', 'r2'), job('w1', ''), job('w1', 'r2', 7), { work: { id: 'w1', revision: 2 }, parameters: '' }]) assert.equal(validJob(bad), false, JSON.stringify(bad));
  assert.equal(sameJob(job(), job()), true);
  assert.equal(sameJob(job(), job('w9')), false); assert.equal(sameJob(job(), job('w1', 'r3')), false); assert.equal(sameJob(job(), job('w1', 'r2', 'q')), false);
  assert.equal(sameJob(job('', 'r2'), job('', 'r2')), false, 'two invalid Jobs are not the same Job');
  for (const [id, rev] of [['kaal#3600', 'f00d'], ['C04/p1711.0001', '2026-12-01T20:00'], ['doc:9aZ', 'v16']]) assert.equal(sameJob(job(id, rev), job(id, rev)), true);
}
