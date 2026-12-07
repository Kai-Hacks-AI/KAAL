import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Target Cases reach DETECTS only through its public interface: the `exports` entry and the `kaal-detects` bin of package.json.
const pkg = join(import.meta.dirname, '..', '..', '..', '..');
function manifest(): any {
  try { return JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')); } catch { return {}; }
}
const entry = (rel: unknown) => (typeof rel === 'string' ? join(pkg, rel) : undefined);
export function binPath(): string | undefined {
  const bin = manifest().bin;
  return entry(typeof bin === 'string' ? bin : bin?.['kaal-detects']);
}
export async function library(): Promise<any> {
  const e = manifest().exports;
  const path = entry(typeof e === 'string' ? e : e?.['.']?.default ?? e?.['.']);
  if (!path || !existsSync(path)) return undefined;
  return import(pathToFileURL(path).href);
}
export function run(args: string[]) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const command = binPath();
  if (!command || !existsSync(command)) return { status: null, text: '', result: {} as any };
  const r = spawnSync(process.execPath, [command, ...args], { encoding: 'utf8', env });
  const text = r.stdout ?? '';
  let result: any;
  try { result = JSON.parse(text.trim().split('\n').pop() ?? ''); } catch { result = {}; }
  return { status: r.status, text, result };
}
export function shipped(): string[] {
  const command = binPath();
  if (!command || !existsSync(command)) return [];
  const dir = join(command, '..');
  return readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(js|mjs)$/.test(f)).map((f) => readFileSync(join(dir, f), 'utf8'));
}
// A 15-defects fixture with BUG1 and BUG2; `breakOne` damages BUG2's known-red list, `reverse` creates in the other order.
export function fixture(o: { breakOne?: boolean; reverse?: boolean } = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'kaal-detects-'));
  const ids = o.reverse ? [2, 1] : [1, 2];
  for (const n of ids) {
    const dir = join(root, `BUG${n}`);
    mkdirSync(dir);
    const guid = `6c1f6f0e-0000-4000-8000-00000000000${n}`;
    writeFileSync(join(dir, `BUG${n}-x.md`), `---\nid: BUG${n}\nguid: ${guid}\ndeclares: [package-lock.json]\nside: content\n---\n# x\n`);
    writeFileSync(join(dir, 'known-red.json'), o.breakOne && n === 2 ? 'broken' : JSON.stringify({ defect: guid, cases: [guid] }));
  }
  return root;
}
