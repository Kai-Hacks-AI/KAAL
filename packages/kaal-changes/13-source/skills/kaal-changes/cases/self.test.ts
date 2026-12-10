/*---
id: SELF1
guid: ab42f177-3623-497e-bbf6-f0bffbda6427
---*/
// The self-check Case the Skill ships (REQ12): it runs on the deployed Skill alone and shows that the command starts, `check`
// returns facts for a fixture and a result round-trips. It reads no source tree and runs no other Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const script = join(import.meta.dirname, '..', 'scripts', import.meta.filename.endsWith('.ts') ? 'kaal-changes.ts' : 'kaal-changes.js');
const run = (...args: string[]) => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  return { code: r.status, out: r.stdout };
};

test('SELF1: the command starts and prints its help', () => {
  const r = run('help');
  assert.equal(r.code, 0);
  assert.ok(r.out.includes('kaal-changes check'));
});

test('SELF1: check returns facts for a fixture as a result', () => {
  const root = mkdtempSync(join(tmpdir(), 'self-'));
  mkdirSync(join(root, '02-changes', 'CHG1'), { recursive: true });
  writeFileSync(join(root, '02-changes', 'CHG1', 'plan.md'), '---\nid: CHG1\nguid: 3b6f2f24-6c1b-4f7e-9d7a-1c2f4d5e6a7b\n---\n');
  const r = run('check', root);
  assert.equal(r.code, 0);
  const result = JSON.parse(r.out);
  assert.equal(result.schema, 'kaal-shares/result@1');
  assert.ok(Array.isArray(result.detail.facts) && result.detail.facts.length > 0);
});

test('SELF1: an unknown command is an ERROR result, never PASS', () => {
  const r = run('nonsense');
  assert.equal(r.code, 3);
  assert.equal(JSON.parse(r.out).execution, 'ERROR');
});
