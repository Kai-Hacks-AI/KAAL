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
  box ??= mkdtempSync(join(tmpdir(), 'kaal-controls-planned-'));
  return mkdtempSync(join(box, 'd-'));
}

const frontmatter = (fields: Record<string, string>) => `/*---\n${Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---*/\n`;

/** A fixture repository: one open Change with a gap and a block, each with its own Case, plus a target Case outside the Change. The gap names that target (`targets`) only when `targeted` is set. */
export function world(states: { gapCase?: State | null; blockCase?: State | null; targetCase?: State | null; complete?: boolean; schema?: string; targeted?: boolean; phase?: string } = {}) {
  const dir = tmp();
  const ids = { gap: randomUUID(), block: randomUUID(), gapCase: randomUUID(), blockCase: randomUUID(), req: randomUUID(), targetCase: randomUUID() };
  const change = join(dir, 'packages', 'x', '02-changes', 'CHG9');
  mkdirSync(join(change, 'gaps'), { recursive: true });
  mkdirSync(join(change, 'blocks'), { recursive: true });
  mkdirSync(join(dir, 'packages', 'x', '11-requirements'), { recursive: true });
  writeFileSync(join(change, 'plan.md'), '# plan\n');
  writeFileSync(join(change, 'gaps', 'GAP1.md'), `---\nid: GAP1\nguid: ${ids.gap}\n${states.targeted ? `targets: [${ids.req}]\n` : ''}---\n`);
  writeFileSync(join(change, 'gaps', 'GAP1.test.ts'), frontmatter({ id: 'TC9', guid: ids.gapCase, verifies: `[${ids.gap}]` }));
  writeFileSync(join(change, 'blocks', 'BLK1.md'), `---\nid: BLK1\nguid: ${ids.block}\n---\n`);
  writeFileSync(join(change, 'blocks', 'BLK1.test.ts'), frontmatter({ id: 'TC10', guid: ids.blockCase, verifies: `[${ids.block}]` }));
  writeFileSync(join(dir, 'packages', 'x', '11-requirements', 'REQ1.test.ts'), frontmatter({ id: 'TC11', guid: ids.targetCase, verifies: `[${ids.req}]` }));
  const states_: Record<string, string> = {};
  const execution: Record<string, string> = {};
  for (const [key, guid] of [['gapCase', ids.gapCase], ['blockCase', ids.blockCase], ['targetCase', ids.targetCase]] as const) {
    const st = key in states ? (states as any)[key] : (key === 'targetCase' ? 'GREEN' : 'RED');
    if (st === null) continue;
    states_[guid] = st;
    execution[guid] = st === 'UNKNOWN' ? 'failed' : 'succeeded';
  }
  const rule = join(dir, 'rule.json');
  writeFileSync(rule, JSON.stringify({ schema: 'kaal-controls/planned-red@1', phase: states.phase ?? 'plan', changes: ['packages/x/02-changes'] }));
  const report = join(dir, 'report.json');
  writeFileSync(report, JSON.stringify({ schema: states.schema ?? 'kaal-tests/observer@1', cases: states_, execution, complete: states.complete ?? true }));
  return { dir, rule, report, change, ids };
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
