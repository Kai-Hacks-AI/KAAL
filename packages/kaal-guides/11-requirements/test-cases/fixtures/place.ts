// Throwaway Skills placed at a path, and the public command run on them. The command is the built one (the package builds itself).
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { builtCommand } from './built.ts';
import { approvedLicences } from './command.ts';

// A valid minimal Skill folder at `<fresh root>/<rel>` with extra files; returns the Skill folder.
export function placed(rel: string, extra: Record<string, string> = {}): string {
  const dir = join(mkdtempSync(join(tmpdir(), 'guides-place-')), rel);
  const files: Record<string, string> = { 'SKILL.md': '---\nname: demo\ndescription: A demo skill for verification.\nlicense: MIT\n---\n# Demo\n', ...extra };
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
  return dir;
}

export function verify(dir: string): { outcome?: string; diagnostics?: { code: string }[] } | undefined {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, [builtCommand(), 'verify', 'skill', dir, '--approved-licences', approvedLicences()], { encoding: 'utf8', env });
  try { return JSON.parse(run.stdout.trimEnd().split('\n').at(-1) ?? ''); } catch { return undefined; }
}
