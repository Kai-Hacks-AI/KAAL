// Throwaway Skills placed at a path, and the public command run on them. Self-contained: the command is found through the manifest's `bin`.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const pkg = join(import.meta.dirname, '..', '..', '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
const bin = join(pkg, manifest.bin['kaal-guides']);

// A valid minimal Skill folder at `<fresh root>/<rel>` with extra files; returns the Skill folder.
export function placed(rel: string, extra: Record<string, string> = {}): string {
  const dir = join(mkdtempSync(join(tmpdir(), 'guides-place-')), rel);
  const files: Record<string, string> = { 'SKILL.md': '---\nname: demo\ndescription: A demo skill for verification.\n---\n# Demo\n', ...extra };
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
  return dir;
}

export function verify(dir: string): { outcome?: string; diagnostics?: { code: string }[] } | undefined {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, [bin, 'verify', 'skill', dir], { encoding: 'utf8', env });
  try { return JSON.parse(run.stdout.trimEnd().split('\n').at(-1) ?? ''); } catch { return undefined; }
}

export function validatorAvailable(): boolean {
  return spawnSync('agentskills', ['--help'], { stdio: 'ignore' }).error === undefined;
}
