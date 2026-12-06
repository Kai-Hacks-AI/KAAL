import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';

// Cases reach CONTROLS only through its public interface: the `kaal-controls` bin that package.json declares.
// A missing command or package is an assertion failure (RED), never a load error (which a Run reads as UNKNOWN).
const pkg = join(import.meta.dirname, '../../../..');
function binPath(): string | undefined {
  try {
    const bin = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin;
    const rel = typeof bin === 'string' ? bin : bin?.['kaal-controls'];
    return rel ? join(pkg, rel) : undefined;
  } catch { return undefined; }
}

export type State = 'GREEN' | 'RED' | 'UNKNOWN';
let box: string | undefined;
export function tmp(): string {
  box ??= mkdtempSync(join(tmpdir(), 'kaal-controls-hotfix-'));
  return mkdtempSync(join(box, 'd-'));
}

interface Options {
  stage?: string;               // 'admission' (default) or 'exit'
  defectCase?: State | null;    // the Defect's Case in the report; null = absent from the report
  otherCase?: State | null;     // an unrelated Case in the report; null = absent
  listed?: boolean;             // admission: the head list names the Case (default true); exit: the head list still names it (default false)
  base?: boolean;               // exit: a base list exists and names the Case (default true)
  headList?: 'ok' | 'empty' | 'unreadable';
  complete?: boolean;
  schema?: string;
  defectMismatch?: boolean;     // exit: the base list names another Defect
}

/** A fixture: the known-red list at the head (and at the base for the exit stage), an Observer report and the rule that names them. */
export function world(o: Options = {}) {
  const dir = tmp();
  const ids = { defect: randomUUID(), defectCase: randomUUID(), otherCase: randomUUID() };
  const stage = o.stage ?? 'admission';
  const named = o.listed ?? (stage === 'admission');
  const headFile = join(dir, 'known-red.json');
  if (o.headList === 'unreadable') writeFileSync(headFile, '{ not json');
  else writeFileSync(headFile, JSON.stringify({ defect: ids.defect, cases: o.headList === 'empty' || !named ? [] : [ids.defectCase] }));
  const rule: Record<string, unknown> = { schema: 'kaal-controls/hotfix@1', stage, knownRed: 'known-red.json' };
  if (stage === 'exit' && o.base !== false) {
    writeFileSync(join(dir, 'base-known-red.json'), JSON.stringify({ defect: o.defectMismatch ? randomUUID() : ids.defect, cases: [ids.defectCase] }));
    rule.base = 'base-known-red.json';
  }
  const cases: Record<string, string> = {};
  const execution: Record<string, string> = {};
  for (const [guid, st] of [[ids.defectCase, o.defectCase === undefined ? (stage === 'admission' ? 'RED' : 'GREEN') : o.defectCase], [ids.otherCase, o.otherCase === undefined ? 'GREEN' : o.otherCase]] as const) {
    if (st === null) continue;
    cases[guid] = st;
    execution[guid] = st === 'UNKNOWN' ? 'failed' : 'succeeded';
  }
  writeFileSync(join(dir, 'rule.json'), JSON.stringify(rule));
  writeFileSync(join(dir, 'report.json'), JSON.stringify({ schema: o.schema ?? 'kaal-tests/observer@1', cases, execution, complete: o.complete ?? true }));
  return { dir, rule: join(dir, 'rule.json'), report: join(dir, 'report.json'), ids };
}

export function run(args: string[]) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const command = binPath();
  if (!command || !existsSync(command)) return { status: null as number | null, result: {} as any };
  const r = spawnSync(process.execPath, [command, ...args], { encoding: 'utf8', env });
  let result: any;
  try { result = JSON.parse((r.stdout ?? '').trim().split('\n').pop() ?? ''); } catch { result = {}; }
  return { status: r.status, result };
}

export const check = (w: { rule: string; report: string }) => run(['check', w.rule, w.report]);

export function shipped(): string[] {
  const command = binPath();
  if (!command || !existsSync(command)) return [];
  const dir = join(command, '..');
  return readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(js|mjs)$/.test(f)).map((f) => readFileSync(join(dir, f), 'utf8'));
}

// The exit-code mapping is SHARES's: Cases ask its library, never a literal.
export async function exitCodeOf(result: object): Promise<number> {
  let shares: any;
  try { shares = await import('@kaihacksai/kaal-shares'); } catch { /* reported below */ }
  assert.equal(typeof shares?.exitCodeOf, 'function', 'the SHARES library is installed and exports exitCodeOf');
  return shares.exitCodeOf(result);
}
