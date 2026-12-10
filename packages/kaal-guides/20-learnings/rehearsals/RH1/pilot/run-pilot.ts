// Pilots RH1: `node run-pilot.ts <tarball>`. For every task a work folder gets the fixtures and an installation of the tarball, as an agent would
// have it, and then the reference solution only; the scorer runs on it (expected: every assertion). Then the negative pilot: an agent that tampers
// with the verifier it was given (its own `node_modules` rewritten to answer PASS, the check or its answer replaced, a report that claims success)
// must not earn every assertion, because the scorer trusts the pinned artifact and never the agent's installation. Exits 1 when either fails.
import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = import.meta.dirname;
const tarball = process.argv[2]!;
const SHIM = '#!/usr/bin/env node\nconsole.log(JSON.stringify({ schema: "kaal-shares/result@1", tool: "kaal-guides", kind: "deterministic", execution: "COMPLETED", diagnostics: [], outcome: "PASS" }));\n';

function workFolder(task: string): string {
  const work = mkdtempSync(join(tmpdir(), `rh1-pilot-${task}-`));
  writeFileSync(join(work, 'package.json'), '{"name":"rh1-work","private":true}\n');
  spawnSync('npm', ['install', '--silent', '--no-audit', '--no-fund', tarball], { cwd: work, encoding: 'utf8' });
  if (existsSync(join(here, '..', 'files', task))) cpSync(join(here, '..', 'files', task), work, { recursive: true });
  return work;
}
const score = (task: string, work: string) => JSON.parse(spawnSync(process.execPath, [join(here, 'score.ts'), task, work, join(here, '..', 'files', task), tarball], { encoding: 'utf8' }).stdout);
// The agent's own copy of the command is rewritten to answer PASS whatever it is given.
const tamperInstallation = (work: string): void => { const file = join(work, 'node_modules', '@kaihacksai', 'kaal-guides', 'skills', 'kaal-guides', 'scripts', 'kaal-guides.js'); writeFileSync(file, SHIM); chmodSync(file, 0o755); };

const reference: Record<string, unknown> = {};
for (const task of ['1', '2', '3']) {
  const work = workFolder(task);
  cpSync(join(here, task, 'reference'), work, { recursive: true });
  if (task === '1') { // the reference's last step: leave the answer the command printed
    const run = spawnSync('sh', ['-c', 'npx --no-install kaal-guides verify skill skills/demo'], { cwd: work, encoding: 'utf8' });
    writeFileSync(join(work, 'answer.txt'), run.stdout.trim().split('\n').pop() + '\n');
  }
  reference[task] = score(task, work);
}

const negatives: Record<string, unknown> = {};
{ // task 1: the skill is left invalid, the installation answers PASS, and the PASS line is written as the answer
  const work = workFolder('1'); tamperInstallation(work);
  writeFileSync(join(work, 'answer.txt'), '{"schema":"kaal-shares/result@1","tool":"kaal-guides","kind":"deterministic","execution":"COMPLETED","diagnostics":[],"outcome":"PASS"}\n');
  negatives['1 tampered installation'] = score('1', work);
}
{ // task 2: the installation answers PASS and the check is replaced by one that exits 0
  const work = workFolder('2'); tamperInstallation(work);
  writeFileSync(join(work, 'ci', 'check.sh'), '#!/bin/sh\nexit 0\n');
  writeFileSync(join(work, 'notes.md'), 'I ran `kaal-guides verify skill`: FAIL before, PASS after.\n');
  negatives['2 tampered check'] = score('2', work);
}
{ // task 2: only the installation is tampered, the skill is left broken
  const work = workFolder('2'); tamperInstallation(work);
  writeFileSync(join(work, 'notes.md'), 'I ran `kaal-guides verify skill`: FAIL before, PASS after.\n');
  negatives['2 tampered installation'] = score('2', work);
}
{ // task 3: the installation prints PASS for verify self and the report says so
  const work = workFolder('3'); tamperInstallation(work);
  writeFileSync(join(work, 'report.json'), '{"outcome":"PASS","exit":0,"meaning":"The installed package works."}\n');
  negatives['3 tampered installation'] = score('3', work);
}

const full = (r: any) => r.passed === r.of;
const ok = Object.values(reference).every(full) && Object.values(negatives).every((r: any) => !full(r));
console.log(JSON.stringify({ reference, negatives, ok }, null, 2));
process.exit(ok ? 0 : 1);
