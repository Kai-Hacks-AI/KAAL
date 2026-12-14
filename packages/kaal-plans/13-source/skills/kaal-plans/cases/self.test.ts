// The self-check Cases of kaal-plans, shipped with the Skill: `kaal-plans verify self` runs them on the deployed Skill alone.
// They need no source tree and no fixture; a plan file is written here and removed.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const scripts = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts');
const script = ['kaal-plans.js', 'kaal-plans.ts'].map((name) => join(scripts, name)).find((path) => existsSync(path)) ?? join(scripts, 'kaal-plans.js');
const run = (...args: string[]) => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const done = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  let last: Record<string, unknown> = {};
  try { last = JSON.parse(done.stdout.trim().split('\n').at(-1) ?? '{}'); } catch { /* help prints text, not a result */ }
  return { done, last };
};

test('kaal-plans self: help prints and exits 0', () => {
  const { done } = run('help');
  assert.equal(done.status, 0);
  assert.match(done.stdout, /kaal-plans ready/);
});

test('kaal-plans self: a well formed plan file is PASS', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plans-self-case-'));
  try {
    const file = join(dir, 'plan.md');
    writeFileSync(file, '---\nkind: plan\nid: PLN1\nguid: 00000000-0000-4000-8000-000000000001\n---\n# Plan\n');
    const { done, last } = run('verify', file);
    assert.equal(last.schema, 'kaal-shares/result@1');
    assert.equal(last.outcome, 'PASS');
    assert.equal(done.status, 0);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('kaal-plans self: an unknown command is ERROR and exits 3', () => {
  const { done, last } = run('no-such-command');
  assert.equal(last.execution, 'ERROR');
  assert.equal(done.status, 3);
});
