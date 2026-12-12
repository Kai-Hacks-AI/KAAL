// The pilot of RH2: `node run-pilot.ts <tarball>`. Each task's reference solution, written only from the prompt, scores every assertion in a fresh copy; each wrong answer scores fewer.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tarball = process.argv[2]!;
const here = import.meta.dirname;
const score = (task: string, kind: string): string => {
  const work = mkdtempSync(join(tmpdir(), `rh2-${task}-${kind}-`));
  cpSync(join(here, '..', 'fixtures', 'files', task), work, { recursive: true });
  cpSync(join(here, '..', 'fixtures', 'pilot', task, kind), work, { recursive: true });
  const run = spawnSync(process.execPath, [join(here, 'score.ts'), task, work, tarball], { encoding: 'utf8' });
  const result = JSON.parse(run.stdout);
  return result.error ? `${kind}: ${result.error}` : `${kind}: ${result.passed}/${result.of}`;
};
for (const task of ['1', '2', '3']) console.log(`task ${task}: ${readdirSync(join(here, '..', 'fixtures', 'pilot', task)).filter((k) => !k.includes('.')).sort().map((kind) => score(task, kind)).join('; ')}`);
