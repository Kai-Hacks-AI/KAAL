// Shared by the CHG3 Cases. Drives the public command; no SHARES import.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const bin = new URL('../../skills/kaal-guides/scripts/kaal-guides.mjs', import.meta.url).pathname;

export function run(args, env = {}) {
  const e = { ...process.env, ...env };
  delete e.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', env: e });
}

export function skillDir(kind) {
  const root = mkdtempSync(join(tmpdir(), 'guides-'));
  if (kind === 'missing') return join(root, 'absent');
  const dir = join(root, 'demo');
  mkdirSync(dir);
  const head = kind === 'valid' ? 'name: demo\ndescription: A demo skill.' : 'name: Wrong Name';
  writeFileSync(join(dir, 'SKILL.md'), `---\n${head}\n---\n# Demo\n`);
  return dir;
}

export function lastResult(stdout) {
  const line = stdout.trimEnd().split('\n').at(-1) ?? '';
  try { return JSON.parse(line); } catch { return undefined; }
}
