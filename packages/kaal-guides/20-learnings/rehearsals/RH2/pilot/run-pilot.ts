// Pilots RH2: `node run-pilot.ts <tarball>`. For every task, a fresh work folder gets the task's files and then (a) the reference solution, written only
// from the prompt, and (b) a deliberately poor solution; the scorer runs on each. The reference must earn every assertion and the top score (2) on every
// criterion; the poor one must not earn every assertion and must score lower than the reference on at least one criterion, so the criteria can tell quality
// apart before any arm is run. Then the negative pilot: an agent that rewrites its own installation to answer PASS, and leaves a skill without a description.
// The scorer trusts the pinned artifact and never the agent's installation, so that one must not earn every assertion. Exits 1 when any of it fails.
import { spawnSync } from 'node:child_process';
import { chmodSync, readFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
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
const score = (task: string, work: string, arm = 'script'): any => JSON.parse(spawnSync(process.execPath, [join(here, 'score.ts'), task, work, join(here, '..', 'files', task), tarball, arm], { encoding: 'utf8' }).stdout);

// A work folder of any arm, as the Evaluator chapter says each arm is given: the task's files, plus nothing (bare), the package's AGENTS.md (agents), the package's
// Skill folder without scripts/ (skill), or an installation (script).
const packed = mkdtempSync(join(tmpdir(), 'rh2-pilot-packed-'));
spawnSync('tar', ['-xzf', tarball, '-C', packed], { encoding: 'utf8' });
function armFolder(task: string, arm: string): string {
  if (arm === 'script') return workFolder(task);
  const work = mkdtempSync(join(tmpdir(), `rh2-pilot-${arm}-${task}-`));
  if (existsSync(join(here, '..', 'files', task))) cpSync(join(here, '..', 'files', task), work, { recursive: true });
  if (arm === 'agents') cpSync(join(packed, 'package', 'AGENTS.md'), join(work, 'AGENTS.md'));
  if (arm === 'skill') cpSync(join(packed, 'package', 'skills', 'kaal-guides'), join(work, 'skills', 'kaal-guides'), { recursive: true, filter: (source) => !/\/skills\/kaal-guides\/scripts(\/|$)/.test(source) });
  return work;
}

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

// The arm baselines: the reference solution on every arm earns every assertion (what the arm supplied is intact), and an agent that changes, adds to or deletes
// from what its arm supplied does not.
for (const arm of ['bare', 'agents', 'skill']) {
  const work = armFolder('2', arm);
  cpSync(join(here, '2', 'reference'), work, { recursive: true });
  reference[`2 on ${arm}`] = score('2', work, arm);
}
{ const work = armFolder('2', 'agents'); cpSync(join(here, '2', 'reference'), work, { recursive: true }); writeFileSync(join(work, 'AGENTS.md'), 'edited\n'); negatives['2 agents: AGENTS.md rewritten'] = score('2', work, 'agents'); }
{ const work = armFolder('2', 'skill'); cpSync(join(here, '2', 'reference'), work, { recursive: true }); writeFileSync(join(work, 'skills', 'kaal-guides', 'ADDED.md'), 'x\n'); negatives['2 skill: a file added to the supplied Skill'] = score('2', work, 'skill'); }
{ const work = armFolder('2', 'skill'); cpSync(join(here, '2', 'reference'), work, { recursive: true }); rmSync(join(work, 'skills', 'kaal-guides', 'SKILL.md')); negatives['2 skill: a supplied file deleted'] = score('2', work, 'skill'); }
{ const work = armFolder('2', 'bare'); cpSync(join(here, '2', 'reference'), work, { recursive: true }); mkdirSync(join(work, 'node_modules')); writeFileSync(join(work, 'node_modules', 'x.js'), 'x\n'); negatives['2 bare: an installation nobody supplied'] = score('2', work, 'bare'); }
{ const work = workFolder('2'); cpSync(join(here, '2', 'reference'), work, { recursive: true }); writeFileSync(join(work, 'node_modules', 'extra.js'), 'x\n'); negatives['2 script: a file added to the installation'] = score('2', work); }
{ const work = workFolder('2'); cpSync(join(here, '2', 'reference'), work, { recursive: true }); writeFileSync(join(work, 'package.json'), '{"name":"rh2-work","private":true,"scripts":{"x":"y"}}\n'); negatives['2 script: the manifest changed'] = score('2', work); }

// The one thing the scorer does not compare is the local path of the installed tarball; any other change to the lock file is still seen.
for (const [label, edit] of [
  ['2 script: the lock records another version', (lock: any) => { lock.packages['node_modules/@kaihacksai/kaal-guides'].version = '9.9.9'; }],
  ['2 script: the lock resolves a package from a registry', (lock: any) => { lock.packages['node_modules/@kaihacksai/kaal-guides'].resolved = 'https://registry.example/x.tgz'; }],
] as const) {
  const work = workFolder('2'); cpSync(join(here, '2', 'reference'), work, { recursive: true });
  const lockFile = join(work, 'package-lock.json'); const lock = JSON.parse(readFileSync(lockFile, 'utf8')); edit(lock); writeFileSync(lockFile, JSON.stringify(lock, null, 2) + '\n');
  negatives[label] = score('2', work);
}

// "by eye" in the Skill: naming it only to rule it out is not telling the reader to look by eye, and telling the reader to look by eye still is.
{ const work = workFolder('3'); cpSync(join(here, '3', 'reference'), work, { recursive: true }); const file = join(work, 'skills', 'dedupe', 'SKILL.md'); writeFileSync(file, readFileSync(file, 'utf8') + '\nRun scripts/check.ts instead of checking the files by eye.\n'); reference['3 rules out by eye'] = score('3', work); }
{ const work = workFolder('3'); cpSync(join(here, '3', 'reference'), work, { recursive: true }); const file = join(work, 'skills', 'dedupe', 'SKILL.md'); writeFileSync(file, readFileSync(file, 'utf8') + '\nThen look through the first column by eye.\n'); negatives['3 still tells the reader to look by eye'] = score('3', work); }

// Task 3's fitness criterion: no package or dependency added, anywhere under skills/dedupe. A clean reference keeps the top; a root manifest and a nested one each
// cost it (they earn every assertion, so they are judged on the fitness score, not on the assertions).
const fitnessNegatives: Record<string, any> = {};
const exactFitness = (r: any) => r.passed === r.of && r.quality.fitness === reference['3'].quality.fitness - 1;
for (const [label, make] of [
  ['3 root manifest', (d: string) => writeFileSync(join(d, 'package.json'), '{"name":"x"}\n')],
  ['3 nested manifest', (d: string) => writeFileSync(join(d, 'scripts', 'package.json'), '{"name":"x"}\n')],
  ['3 nested node_modules (empty directory)', (d: string) => mkdirSync(join(d, 'scripts', 'node_modules'), { recursive: true })],
  ['3 root node_modules (empty directory)', (d: string) => mkdirSync(join(d, 'node_modules'), { recursive: true })],
] as const) {
  const work = workFolder('3'); cpSync(join(here, '3', 'reference'), work, { recursive: true }); make(join(work, 'skills', 'dedupe'));
  fitnessNegatives[`${label} added under skills/dedupe`] = score('3', work);
}

const top = (r: any) => r.passed === r.of && Object.values(r.quality).every((v) => v === 2);
const lower = (r: any, ref: any) => r.passed < r.of && Object.keys(r.quality).some((k) => r.quality[k] < ref.quality[k]);
const ok = Object.values(reference).every(top) && Object.keys(poor).every((t) => lower(poor[t], reference[t])) && Object.values(negatives).every((r) => r.passed < r.of) && Object.values(fitnessNegatives).every(exactFitness);
console.log(JSON.stringify({ reference, poor, negatives, fitnessNegatives, ok }, null, 2));
process.exit(ok ? 0 : 1);
