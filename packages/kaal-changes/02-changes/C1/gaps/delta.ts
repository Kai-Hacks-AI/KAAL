// Fixture beside the change Cases of C1's gaps; it dies with the Change.
// Each function reads a package and the independent evidence of its gap's delta, and returns an outcome. It executes no Case and reads no target Case outcome.
// GREEN: every fact the gap's Target names holds and the evidence shows it. RED: a fact is read and does not hold, or a complete report lacks a shipped Case.
// UNKNOWN: evidence is missing, belongs to another artifact, is incomplete, or an execution did not succeed. Nothing is defaulted. Imports nothing outside node:*.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export type Outcome = 'GREEN' | 'RED' | 'UNKNOWN';
export interface Result { outcome: Outcome; reasons: string[] }
export interface Artifact { name?: string; version?: string; integrity?: string }
export interface Shipped { path?: string; guid?: string }
// The consumer's Observer report of the installed artifact: the inventory it actually shipped, and the Cases it ran from that inventory.
export interface ConsumerRun { artifact?: Artifact; inventory?: Shipped[]; cases?: Record<string, string>; execution?: Record<string, string>; complete?: boolean }
export interface Assertion { id?: string; pass?: boolean }
export interface Arm { assertions?: Assertion[] }
// One RH1 run: graded assertions per arm and the observed difference between the arms (none, with-better, without-better or mixed).
export interface Rehearsal { artifact?: Artifact; skillDeployed?: boolean; arms?: Record<string, Arm>; difference?: string }

const result = (red: string[], unknown: string[]): Result => (red.length ? { outcome: 'RED', reasons: red } : unknown.length ? { outcome: 'UNKNOWN', reasons: unknown } : { outcome: 'GREEN', reasons: [] });
const text = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : undefined);
const json = (f: string): any => { const t = text(f); return t === undefined ? undefined : JSON.parse(t); };
const walk = (d: string): string[] => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' || e.name === 'dist' ? [] : walk(join(d, e.name))) : [join(d, e.name)])) : []);

/** Exact identity: the evidence's artifact digest must equal the digest supplied for the artifact under evaluation (KAAL_ARTIFACT_DIGEST). Presence is not identity. */
function identity(pkg: string, a: Artifact | undefined, digest: string | undefined, what: string): string[] {
  const own = json(join(pkg, 'package.json')) ?? {};
  if (!digest) return ['no artifact digest was supplied (KAAL_ARTIFACT_DIGEST), so no evidence can be bound to an artifact'];
  if (!a || !a.integrity) return [`${what} carries no artifact digest`];
  const out: string[] = [];
  if (a.integrity !== digest) out.push(`${what} is for another artifact (digest ${a.integrity}, not ${digest})`);
  if (a.name !== own.name || a.version !== own.version) out.push(`${what} names ${a.name}@${a.version}, not ${own.name}@${own.version}`);
  return out;
}

/** Where the Skill is in a package: its source (13-source/skills/kaal-changes) or, in a deployed copy, skills/kaal-changes. */
const skillDir = (pkg: string): string => (existsSync(join(pkg, '13-source', 'skills', 'kaal-changes')) ? join(pkg, '13-source', 'skills', 'kaal-changes') : join(pkg, 'skills', 'kaal-changes'));

/** G1: the reference exists, declares the three terms and states where change Cases and target Cases live. */
export function g1Delta(pkg: string): Result {
  const f = join(skillDir(pkg), 'references', 'change.md');
  const t = text(f);
  if (t === undefined) return result([`${f} does not exist`], []);
  const red: string[] = [];
  const declared = (/^declares:\s*\[(.*)\]/m.exec(t)?.[1] ?? '').split(',').map((x) => x.trim());
  for (const term of ['change-container', 'element-identity', 'case-placement']) if (!declared.includes(term)) red.push(`the reference does not declare ${term}`);
  if (!/Change Cases[^\n]*(sit|live)[^\n]*Change folder/i.test(t)) red.push('the reference does not state where change Cases live');
  if (!/Target Cases[^\n]*beside/i.test(t)) red.push('the reference does not state where target Cases live');
  return result(red, []);
}

/** G2: the build is declared, and a consumer's report shows the installed package's shipped Cases ran. */
export function g2Delta(pkg: string, run: ConsumerRun | undefined, digest: string | undefined): Result {
  const own = json(join(pkg, 'package.json')) ?? {};
  const red: string[] = []; const unknown: string[] = [];
  const b = own.kaalBuild;
  if (!b || b.language !== 'typescript' || b.output !== 'dist') red.push('package.json does not declare kaalBuild (typescript to dist)');
  if (!(own.files ?? []).some((x: string) => x === 'dist/' || x === 'skills/')) red.push('package.json files does not include the built output (dist/ or skills/)');
  if (!run) unknown.push('no consumer run (KAAL_CONSUMER_RUN)');
  else {
    const who = identity(pkg, run.artifact, digest, 'the consumer run');
    if (who.length) unknown.push(...who); // evidence for another artifact decides nothing
    else {
      // The shipped inventory is what the consumer actually installed, not what the source would produce.
      const shippedCases = (run.inventory ?? []).filter((f) => /^(dist|skills)\/.*\.test\.js$/.test(f.path ?? ''));
      if (!run.inventory) unknown.push('the consumer run lists no shipped inventory');
      else if (shippedCases.length === 0) red.push('the shipped inventory holds no shipped Case');
      if (run.complete !== true) unknown.push('the consumer run is not complete');
      for (const f of shippedCases) {
        const g = f.guid ?? '';
        const seen = run.cases?.[g];
        if (!g) unknown.push(`${f.path} has no guid in the inventory`);
        else if (seen === undefined) { if (run.complete === true) red.push(`shipped Case ${f.path} is not among the Cases the consumer ran`); else unknown.push(`shipped Case ${f.path} is not in the incomplete run`); }
        else if (seen === 'RED') red.push(`shipped Case ${f.path} is RED in the consumer`);
        else if (seen !== 'GREEN') unknown.push(`shipped Case ${f.path} is ${seen}`);
        else if (run.execution?.[g] !== 'succeeded') unknown.push(`shipped Case ${f.path} did not execute successfully`);
      }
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

/** G3: the Skill ships, and RH1's graded assertions for this artifact are consistent with the observed difference they report. */
export function g3Delta(pkg: string, run: Rehearsal | undefined, digest: string | undefined): Result {
  const own = json(join(pkg, 'package.json')) ?? {};
  const red: string[] = []; const unknown: string[] = [];
  if (!existsSync(join(skillDir(pkg), 'SKILL.md'))) red.push('the Skill (SKILL.md) does not exist');
  if (!(own.files ?? []).includes('skills/')) red.push('package.json files does not include skills/');
  if (!run) unknown.push('no recorded RH1 run');
  else {
    const who = identity(pkg, run.artifact, digest, 'the RH1 run');
    if (who.length) unknown.push(...who); // a rehearsal of another artifact decides nothing
    else {
      if (run.skillDeployed !== true) unknown.push('the Skill is not recorded as deployed in the rehearsal consumer');
      const arms = ['without-skill', 'with-skill'].map((n) => run.arms?.[n]?.assertions);
      if (arms.some((a) => !Array.isArray(a) || a.length === 0 || a.some((x) => !x.id || typeof x.pass !== 'boolean'))) unknown.push('an arm has no graded assertions (an assertion needs an id and a pass value)');
      else {
        const [without, withSkill] = arms as Assertion[][];
        const ids = (a: Assertion[]) => a.map((x) => x.id).sort().join(',');
        if (ids(without) !== ids(withSkill)) unknown.push('the arms were not graded on the same assertions');
        else {
          if (withSkill.some((x) => !x.pass)) red.push('a graded assertion of the with-Skill arm fails');
          const passed = (a: Assertion[]) => a.filter((x) => x.pass).length;
          const derived = passed(withSkill) === passed(without) ? 'none' : passed(withSkill) > passed(without) ? 'with-better' : 'without-better';
          const pairs = withSkill.some((x) => without.find((y) => y.id === x.id)!.pass !== x.pass);
          const expected = derived === 'none' && pairs ? 'mixed' : derived;
          if (!run.difference) unknown.push('no observed difference is recorded (including none)');
          else if (run.difference !== expected) red.push(`the recorded difference "${run.difference}" contradicts the graded assertions (${expected})`);
        }
      }
    }
  }
  return result(red, unknown);
}
