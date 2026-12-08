/*---
id: TC33
guid: 6be544c1-6ce7-4d0c-b96f-1202f7e6fe0e
verifies: [056129f5-2823-4255-9f81-c86e401e4774]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..');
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

test('REQ9: verify self on the Skill folder alone prints one SHARES result and passes', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const { script } = aloneCopy();
  const { status, result } = run(script, ['verify', 'self']);
  assert.equal(result?.tool, 'kaal-guides verify self');
  assert.equal(result?.execution, 'COMPLETED');
  assert.equal(result?.outcome, 'PASS', JSON.stringify(result?.diagnostics));
  assert.equal(status, 0);
  assert.equal(result?.detail?.schema, 'kaal-tests/observer@1');
  assert.equal(result?.detail?.complete, true);
});

test('REQ9: a broken rules suite is FAIL, and wrong use is ERROR', (context) => {
  if (!validatorAvailable()) return context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  const { dir, script } = aloneCopy();
  const scripts = join(dir, 'scripts');
  for (const name of readdirSync(scripts)) if (name.startsWith('skill-rules')) rmSync(join(scripts, name), { force: true });
  const broken = run(script, ['verify', 'self']);
  assert.equal(broken.result?.outcome, 'FAIL', 'the rules suite cannot load');
  assert.equal(broken.status, 1);
  assert.equal(run(aloneCopy().script, ['verify', 'self', 'extra']).result?.execution, 'ERROR', 'an argument is wrong use');
});

test('REQ9: without the validator the self-check is UNKNOWN, and FAIL when it is required', () => {
  const noValidator = { PATH: '/nonexistent-bin' };
  const { script } = aloneCopy();
  const unknown = run(script, ['verify', 'self'], noValidator);
  assert.equal(unknown.result?.outcome, 'UNKNOWN');
  assert.equal(unknown.status, 2);
  const required = run(script, ['verify', 'self'], { ...noValidator, KAAL_REQUIRE_VALIDATOR: '1' });
  assert.equal(required.result?.outcome, 'FAIL');
  assert.equal(required.status, 1);
});
