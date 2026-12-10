// Pilots RH1: for every task, a fresh copy of its fixtures and of the installed package gets the reference solution only, and the scorer runs on it.
// `node run-pilot.ts <folder with node_modules/@kaihacksai/kaal-guides installed from the tarball>`; prints the counts per task.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = import.meta.dirname;
const installed = process.argv[2];
const counts = {};
for (const task of ['1', '2', '3']) {
  const work = mkdtempSync(join(tmpdir(), `rh1-pilot-${task}-`));
  cpSync(join(installed, 'node_modules'), join(work, 'node_modules'), { recursive: true, verbatimSymlinks: true });
  if (existsSync(join(here, '..', 'files', task))) cpSync(join(here, '..', 'files', task), work, { recursive: true });
  cpSync(join(here, task, 'reference'), work, { recursive: true });
  if (task === '3') rmSync(join(work, 'node_modules', '@kaihacksai', 'kaal-guides', 'skills', 'kaal-guides', 'cases', 'self.test.js')); // the setup of task 3
  const bin = join(work, 'node_modules', '.bin');
  if (task === '1') { // the reference's last step: leave the answer the command printed
    const run = spawnSync('sh', ['-c', 'kaal-guides verify skill skills/demo'], { cwd: work, encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
    writeFileSync(join(work, 'answer.txt'), run.stdout.trim().split('\n').pop() + '\n');
  }
  const scored = spawnSync(process.execPath, [join(here, 'score.ts'), task, work, join(here, '..', 'files', task)], { encoding: 'utf8' });
  counts[task] = JSON.parse(scored.stdout);
}
console.log(JSON.stringify(counts, null, 2));
