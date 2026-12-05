import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const here = import.meta.dirname;
// The package root is four folders up from <folder>/test-cases inside 02-changes/CHG1.
export const pkg = join(here, '..', '..', '..', '..');

export function bin(): string | undefined {
  const manifest = join(pkg, 'package.json');
  if (!existsSync(manifest)) return undefined;
  return join(pkg, Object.values(JSON.parse(readFileSync(manifest, 'utf8')).bin ?? {})[0] as string);
}

// Placeholder shape, fixed by the DO inside the behavior the requirements state:
// guards.json = { "safeguards": [ { "subject", "name", "command" } ] };
// report = { schema: 'kaal-guards/protect@1', subject, subjects: [ subject ],
//            safeguards: [ { folder, name, command, ran, exitCode, stdout, stderr, output? } ],
//            skipped: [ folder ], unknown?: reason }
// Exit codes follow the common contract SHARES owns. Until SHARES supplies it these Cases use its proposed values:
// PASS 0, FAIL 1, UNKNOWN 2, tool failure 3. GUARDS defines none of its own.
export const PASS = 0, FAIL = 1, UNKNOWN = 2;
export function declare(name: string, command: string, subject = 'promotion') {
  return JSON.stringify({ safeguards: [{ subject, name, command }] });
}

export function run(files: Record<string, string>, subject = 'promotion', env: Record<string, string> = {}, root?: string): { status: number | null; report: any; dir: string } {
  const dir = root ?? mkdtempSync(join(tmpdir(), 'kaal-guards-'));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  const entry = bin();
  if (!entry || !existsSync(entry)) return { status: null, report: undefined, dir };
  const full = { ...process.env, ...env };
  delete full.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [entry, 'protect', subject, dir], { encoding: 'utf8', env: full });
  let report: any;
  try { report = JSON.parse(r.stdout); } catch { report = undefined; }
  return { status: r.status, report, dir };
}

export const exit = (code: number) => `node -e "process.exit(${code})"`;
