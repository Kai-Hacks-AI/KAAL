// Fixture beside the change Cases of C1's gaps; it dies with the Change.
// Each function reads a package and the independent evidence of its gap's delta, and returns an outcome. It executes no Case and reads no target Case outcome.
// GREEN: every fact the gap's Target names holds and the evidence shows it. RED: a fact is read and does not hold, or a complete report lacks a shipped Case.
// UNKNOWN: evidence is missing, belongs to another artifact, is incomplete, or an execution did not succeed. Nothing is defaulted. Imports nothing outside node:*.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export type Outcome = 'GREEN' | 'RED' | 'UNKNOWN';
export interface Result { outcome: Outcome; reasons: string[] }
export interface Artifact { name?: string; version?: string; integrity?: string }
export interface ConsumerRun { artifact?: Artifact; cases?: Record<string, string>; execution?: Record<string, string>; complete?: boolean }
export interface Arm { complete?: boolean; graded?: boolean; passed?: boolean }
export interface Rehearsal { artifact?: Artifact; skillDeployed?: boolean; arms?: Record<string, Arm>; difference?: string }

const result = (red: string[], unknown: string[]): Result => (red.length ? { outcome: 'RED', reasons: red } : unknown.length ? { outcome: 'UNKNOWN', reasons: unknown } : { outcome: 'GREEN', reasons: [] });
const text = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : undefined);
const json = (f: string): any => { const t = text(f); return t === undefined ? undefined : JSON.parse(t); };
const walk = (d: string): string[] => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' || e.name === 'dist' ? [] : walk(join(d, e.name))) : [join(d, e.name)])) : []);

/** Exact identity of the artifact the evidence is about; evidence for another artifact is not evidence. */
function identity(pkg: string, a: Artifact | undefined, what: string): string[] {
  const own = json(join(pkg, 'package.json')) ?? {};
  if (!a) return [`${what} names no artifact`];
  const out: string[] = [];
  if (a.name !== own.name || a.version !== own.version) out.push(`${what} is for ${a.name}@${a.version}, not ${own.name}@${own.version}`);
  if (!a.integrity) out.push(`${what} has no artifact integrity`);
  return out;
}

/** G1: the reference exists, declares the three terms and states where change Cases and target Cases live. */
export function g1Delta(pkg: string): Result {
  const f = join(pkg, 'skills', 'kaal-changes', 'references', 'change.md');
  const t = text(f);
  if (t === undefined) return result([`${f} does not exist`], []);
  const red: string[] = [];
  const declared = (/^declares:\s*\[(.*)\]/m.exec(t)?.[1] ?? '').split(',').map((x) => x.trim());
  for (const term of ['change-container', 'element-identity', 'case-placement']) if (!declared.includes(term)) red.push(`the reference does not declare ${term}`);
  if (!/Change Cases[^\n]*(sit|live)[^\n]*Change folder/i.test(t)) red.push('the reference does not state where change Cases live');
  if (!/Target Cases[^\n]*beside/i.test(t)) red.push('the reference does not state where target Cases live');
  return result(red, []);
}

/** The shipped Cases: the guids of the Cases the build compiles into dist. */
export function shippedGuids(pkg: string): string[] {
  return ['10-intent', '11-requirements'].flatMap((d) => walk(join(pkg, d))).filter((f) => f.endsWith('.test.ts')).map((f) => /^guid:\s*(.*)$/m.exec(readFileSync(f, 'utf8'))?.[1].trim() ?? '');
}

/** G2: the build is declared, and a consumer's report shows the installed package's shipped Cases ran. */
export function g2Delta(pkg: string, run: ConsumerRun | undefined): Result {
  const own = json(join(pkg, 'package.json')) ?? {};
  const red: string[] = []; const unknown: string[] = [];
  const b = own.kaalBuild;
  if (!b || b.language !== 'typescript' || b.output !== 'dist') red.push('package.json does not declare kaalBuild (typescript to dist)');
  if (!(own.files ?? []).includes('dist/')) red.push('package.json files does not include dist/');
  if (!run) unknown.push('no consumer run (KAAL_CONSUMER_RUN)');
  else {
    unknown.push(...identity(pkg, run.artifact, 'the consumer run'));
    if (run.complete !== true) unknown.push('the consumer run is not complete');
    for (const g of shippedGuids(pkg)) {
      const seen = run.cases?.[g];
      if (seen === undefined) { if (run.complete === true) red.push(`shipped Case ${g} is not among the Cases the consumer ran`); else unknown.push(`shipped Case ${g} is not in the incomplete run`); }
      else if (seen === 'RED') red.push(`shipped Case ${g} is RED in the consumer`);
      else if (seen !== 'GREEN') unknown.push(`shipped Case ${g} is ${seen}`);
      else if (run.execution?.[g] !== 'succeeded') unknown.push(`shipped Case ${g} did not execute successfully`);
    }
  }
  return result(red, unknown);
}

/** The latest recorded RH1 run (runs/YYMMDD-NN/run.json), if any. */
export function latestRehearsal(pkg: string): Rehearsal | undefined {
  const dir = join(pkg, '20-learnings', 'rehearsals', 'RH1', 'runs');
  const runs = existsSync(dir) ? readdirSync(dir).filter((n) => existsSync(join(dir, n, 'run.json'))).sort() : [];
  return runs.length ? json(join(dir, runs[runs.length - 1], 'run.json')) : undefined;
}

/** G3: the Skill ships, and RH1's graded observed evidence for this artifact shows what the rehearsal demonstrated. */
export function g3Delta(pkg: string, run: Rehearsal | undefined): Result {
  const own = json(join(pkg, 'package.json')) ?? {};
  const red: string[] = []; const unknown: string[] = [];
  if (!existsSync(join(pkg, 'skills', 'kaal-changes', 'SKILL.md'))) red.push('skills/kaal-changes/SKILL.md does not exist');
  if (!(own.files ?? []).includes('skills/')) red.push('package.json files does not include skills/');
  if (!run) unknown.push('no recorded RH1 run');
  else {
    unknown.push(...identity(pkg, run.artifact, 'the RH1 run'));
    if (run.skillDeployed !== true) unknown.push('the Skill is not recorded as deployed in the rehearsal consumer');
    for (const arm of ['without-skill', 'with-skill']) {
      const a = run.arms?.[arm];
      if (!a || a.complete !== true) unknown.push(`arm ${arm} is missing or incomplete`);
      else if (a.graded !== true) unknown.push(`arm ${arm} is not graded`);
      else if (arm === 'with-skill' && a.passed === false) red.push('a graded assertion of the with-Skill arm fails');
    }
    if (typeof run.difference !== 'string' || !run.difference) unknown.push('no observed difference is recorded (including none)');
  }
  return result(red, unknown);
}
