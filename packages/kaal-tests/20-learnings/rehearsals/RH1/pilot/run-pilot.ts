// `node run-pilot.ts <tarball>`: the reference solutions score every assertion, and the poor ones do not. It scores each in a fresh copy of the task's files plus the solution.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tarball = process.argv[2];
if (!tarball) { console.error('usage: node run-pilot.ts <tarball>'); process.exit(2); }
const here = import.meta.dirname;
const rh = join(here, '..');
let bad = 0;
for (const task of ['1', '2', '3', '4']) {
  for (const kind of ['reference', ...readdirSync(join(here, task)).filter((d) => d.startsWith('poor')).sort()]) {
    const copy = mkdtempSync(join(tmpdir(), `rh1-pilot-${task}-${kind}-`));
    cpSync(join(rh, 'files', task), copy, { recursive: true });
    cpSync(join(here, task, kind), copy, { recursive: true });
    const run = spawnSync(process.execPath, [join(here, 'score.ts'), task, copy, tarball], { encoding: 'utf8' });
    let result: any; try { result = JSON.parse(run.stdout); } catch { result = { error: run.stdout + run.stderr }; }
    const ok = kind === 'reference' ? result.passed === result.of : result.passed < result.of;
    console.log(`task ${task} ${kind}: ${result.error ?? `${result.passed}/${result.of}`}${ok ? '' : '  <-- unexpected'}`);
    if (!ok) bad++;
  }
}
process.exit(bad ? 1 : 0);
