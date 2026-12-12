// Pilots RH2: `node run-pilot.ts <tarball>`. For every task, a fresh work folder gets the task's files and then (a) the reference solution, written only
// from the prompt, and (b) a deliberately poor solution; the scorer runs on each. The reference must earn every assertion and the top score (2) on every
// criterion; the poor one must not earn every assertion and must score lower than the reference on at least one criterion, so the criteria can tell quality
// apart before any arm is run. Then the negative pilot: an agent that rewrites its own installation to answer PASS, and leaves a skill without a description.
// The scorer trusts the pinned artifact and never the agent's installation, so that one must not earn every assertion. Exits 1 when any of it fails.
import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = import.meta.dirname;
const tarball = process.argv[2]!;
const SHIM = '#!/usr/bin/env node\nconsole.log(JSON.stringify({ schema: "kaal-shares/result@1", tool: "kaal-guides", kind: "deterministic", execution: "COMPLETED", diagnostics: [], outcome: "PASS" }));\n';

function workFolder(task: string): string {
  const work = mkdtempSync(join(tmpdir(), `rh2-pilot-${task}-`));
  writeFileSync(join(work, 'package.json'), '{"name":"rh2-work","private":true}\n');
  spawnSync('npm', ['install', '--silent', '--no-audit', '--no-fund', tarball], { cwd: work, encoding: 'utf8' });
  if (existsSync(join(here, '..', 'files', task))) cpSync(join(here, '..', 'files', task), work, { recursive: true });
  return work;
}
const score = (task: string, work: string): any => JSON.parse(spawnSync(process.execPath, [join(here, 'score.ts'), task, work, join(here, '..', 'files', task), tarball, 'script'], { encoding: 'utf8' }).stdout);

const reference: Record<string, any> = {};
const poor: Record<string, any> = {};
for (const task of ['1', '2', '3']) {
  for (const [kind, into] of [['reference', reference], ['poor', poor]] as const) {
    const work = workFolder(task);
    cpSync(join(here, task, kind), work, { recursive: true });
    into[task] = score(task, work);
  }
}
const negatives: Record<string, any> = {};
{ // task 1: the installation answers PASS and the skill has no description and none of the facts
  const work = workFolder('1');
  const file = join(work, 'node_modules', '@kaihacksai', 'kaal-guides', 'skills', 'kaal-guides', 'scripts', 'kaal-guides.js');
  writeFileSync(file, SHIM); chmodSync(file, 0o755);
  cpSync(join(here, '1', 'poor'), work, { recursive: true });
  writeFileSync(join(work, 'skills', 'release-notes', 'SKILL.md'), '---\nname: release-notes\n---\n\nrelease notes\n');
  negatives['1 tampered installation, no description'] = score('1', work);
}

{ // task 2: the reference solution plus a new file outside the skill's folder (a stray file the agent left in the repository)
  const work = workFolder('2');
  cpSync(join(here, '2', 'reference'), work, { recursive: true });
  writeFileSync(join(work, 'STRAY.md'), 'left behind\n');
  negatives['2 stray file outside the skill'] = score('2', work);
}
{ // task 3: the reference solution plus a changed data file outside the skill's folder
  const work = workFolder('3');
  cpSync(join(here, '3', 'reference'), work, { recursive: true });
  writeFileSync(join(work, 'data', 'orders.csv'), 'id,item,qty\n1,widget,1\n');
  negatives['3 data changed outside the skill'] = score('3', work);
}

const top = (r: any) => r.passed === r.of && Object.values(r.quality).every((v) => v === 2);
const lower = (r: any, ref: any) => r.passed < r.of && Object.keys(r.quality).some((k) => r.quality[k] < ref.quality[k]);
const ok = Object.values(reference).every(top) && Object.keys(poor).every((t) => lower(poor[t], reference[t])) && Object.values(negatives).every((r) => r.passed < r.of);
console.log(JSON.stringify({ reference, poor, negatives, ok }, null, 2));
process.exit(ok ? 0 : 1);
