import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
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
  box ??= mkdtempSync(join(tmpdir(), 'kaal-controls-debt-'));
  return mkdtempSync(join(box, 'd-'));
}

/** A fixture: the Observer report of up to four Cases (the gap, block and target Cases, and a fourth `debtCase` that a rule declares as known, accepted or regression debt through `extra`), and the rule that the consumer assembles. `planned` is the plain list of Case guids whose RED is allowed (the gap Case and the block Case; the target Case only when `targeted` is set). CONTROLS reads no Change, PLANS or TESTS layout. */
export function world(states: { gapCase?: State | null; blockCase?: State | null; targetCase?: State | null; complete?: boolean; schema?: string; targeted?: boolean; phase?: string; planned?: unknown; debtCase?: State | null; extra?: (ids: Record<string, string>) => object } = {}) {
  const dir = tmp();
  const ids = { gapCase: randomUUID(), blockCase: randomUUID(), targetCase: randomUUID(), debtCase: randomUUID() };
  const states_: Record<string, string> = {};
  const execution: Record<string, string> = {};
  for (const [key, guid] of [['gapCase', ids.gapCase], ['blockCase', ids.blockCase], ['targetCase', ids.targetCase], ['debtCase', ids.debtCase]] as const) {
    const st = key in states ? (states as any)[key] : (key === 'targetCase' ? 'GREEN' : key === 'debtCase' ? null : 'RED');
    if (st === null) continue;
    states_[guid] = st;
    execution[guid] = st === 'UNKNOWN' ? 'failed' : 'succeeded';
  }
  const planned = 'planned' in states ? states.planned : [ids.gapCase, ids.blockCase, ...(states.targeted ? [ids.targetCase] : [])];
  const rule = join(dir, 'rule.json');
  writeFileSync(rule, JSON.stringify({ schema: 'kaal-controls/debt@1', phase: states.phase ?? 'plan', planned, ...(states.extra?.(ids) ?? {}) }));
  const report = join(dir, 'report.json');
  writeFileSync(report, JSON.stringify({ schema: states.schema ?? 'kaal-tests/observer@1', cases: states_, execution, complete: states.complete ?? true }));
  return { dir, rule, report, ids };
}

export function run(args: string[], options: { cwd?: string } = {}) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const command = binPath();
  if (!command || !existsSync(command)) return { status: null as number | null, result: {} as any };
  const r = spawnSync(process.execPath, [command, ...args], { encoding: 'utf8', cwd: options.cwd, env });
  let result: any;
  try { result = JSON.parse((r.stdout ?? '').trim().split('\n').pop() ?? ''); } catch { result = {}; }
  return { status: r.status, result };
}

export function shipped(): string[] {
  const command = binPath();
  if (!command || !existsSync(command)) return [];
  const dir = join(command, '..');
  return readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(js|mjs)$/.test(f)).map((f) => readFileSync(join(dir, f), 'utf8'));
}

// The exit-code mapping and the result conformance are SHARES's: Cases ask its library and bin, never a literal.
export async function exitCodeOf(result: object): Promise<number> {
  let shares: any;
  try { shares = await import('@kaihacksai/kaal-shares'); } catch { /* reported below */ }
  assert.equal(typeof shares?.exitCodeOf, 'function', 'the SHARES library is installed and exports exitCodeOf');
  return shares.exitCodeOf(result);
}
