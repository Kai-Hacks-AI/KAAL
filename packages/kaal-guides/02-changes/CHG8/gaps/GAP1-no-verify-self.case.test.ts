/*---
id: TC34
guid: 0cd6c9ca-fd10-40b9-b349-ac7071ee740b
verifies: [9eed892a-950f-41af-9e3d-957a6ad0b29b]
---*/
// Change Case of CHG8: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
const skillDirOf = () => join(pkg, 'skills', 'kaal-guides');
const scriptRel = () => String(manifest.bin['kaal-guides']).replace(/^skills\/kaal-guides\//, '');

// The Skill folder on its own: no package.json beside it, no node_modules above it.
function aloneCopy(): { dir: string; script: string } {
  const dir = join(mkdtempSync(join(tmpdir(), 'guides-alone-')), 'kaal-guides');
  cpSync(skillDirOf(), dir, { recursive: true });
  return { dir, script: join(dir, scriptRel()) };
}
function run(script: string, args: string[], env: Record<string, string | undefined> = {}) {
  const e = { ...process.env, ...env } as Record<string, string | undefined>;
  delete e.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env: e as NodeJS.ProcessEnv });
  let result: any;
  try { result = JSON.parse(r.stdout.trimEnd().split('\n').at(-1) ?? ''); } catch { result = undefined; }
  return { status: r.status, result };
}
const validatorAvailable = () => spawnSync('agentskills', ['--help'], { stdio: 'ignore' }).error === undefined;

test('GAP1: verify self is a command and not a folder to verify', () => {
  const { result } = run(join(skillDirOf(), scriptRel()), ['verify', 'self']);
  assert.equal(result?.tool, 'kaal-guides verify self');
});
