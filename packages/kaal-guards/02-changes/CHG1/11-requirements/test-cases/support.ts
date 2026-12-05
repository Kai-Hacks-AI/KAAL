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
// guards.json = { "guards": [ { "name", "command" } ] };
// report = { schema: 'kaal-guards/run@1', guards: [ { folder, name, command, ran, exitCode, stdout, stderr, unknown? } ],
//            skipped: [ folder ], unknown?: reason }
export function declare(name: string, command: string) {
  return JSON.stringify({ guards: [{ name, command }] });
}

export function run(files: Record<string, string>): { status: number | null; report: any } {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-guards-'));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  const entry = bin();
  if (!entry || !existsSync(entry)) return { status: null, report: undefined };
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [entry, 'run', dir], { encoding: 'utf8', env });
  let report: any;
  try { report = JSON.parse(r.stdout); } catch { report = undefined; }
  return { status: r.status, report };
}

export const exit = (code: number) => `node -e "process.exit(${code})"`;
