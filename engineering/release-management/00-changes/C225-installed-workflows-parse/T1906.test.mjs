// Case release/T1906 tests: release/C225. Every workflow source of Wiring is something GitHub accepts: no job-level env value names a context GitHub does not offer there.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const dir = join(repo, 'engineering/release-management/05-src/wiring/workflows');
// GitHub offers these contexts in a job's `env` (workflow syntax, "context availability"): github, needs, strategy, matrix, vars, secrets, inputs. `runner`, `job` and `steps` exist only inside a step.
const forbidden = ['runner', 'job', 'steps'];
export const id = 'release/T1906';
export const tests = ['release/C225'];
export const title = 'no workflow source names the runner, job or steps context in a job-level env value, which GitHub rejects as a whole workflow';
export function jobLevelEnv(text) {
  const out = [];
  const lines = text.split('\n');
  let inJobs = false;
  let jobEnv = false;
  for (const line of lines) {
    if (/^jobs:\s*$/.test(line)) { inJobs = true; continue; }
    if (!inJobs) continue;
    if (/^\S/.test(line) && !/^\s*#/.test(line)) break;
    if (/^    env:\s*$/.test(line)) { jobEnv = true; continue; }
    if (jobEnv && /^      \S/.test(line)) { if (!/^\s*#/.test(line)) out.push(line); continue; }
    if (jobEnv && !/^\s*(#.*)?$/.test(line)) jobEnv = false;
  }
  return out;
}
export async function run() {
  const files = readdirSync(dir).filter((f) => f.endsWith('.yml'));
  assert.ok(files.length > 0, 'no workflow source found');
  for (const f of files) {
    for (const line of jobLevelEnv(readFileSync(join(dir, f), 'utf8'))) {
      for (const name of forbidden) assert.ok(!new RegExp(`\\b${name}\\.`).test(line), `${f}: a job-level env value uses the ${name} context: ${line.trim()}`);
    }
  }
  const bad = 'jobs:\n  a:\n    env:\n      X: ${{ runner.temp }}/x\n    steps: []\n';
  assert.equal(jobLevelEnv(bad).length, 1, 'the check does not see a job-level env value');
}
