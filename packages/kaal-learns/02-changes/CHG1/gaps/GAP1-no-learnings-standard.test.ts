/*---
id: TC5
guid: a01dcb1c-7e6c-4b39-b865-e1b04221ce13
verifies: [e85d9353-fbcb-4d98-98fa-e9b76674400f]
---*/
// Change Case of CHG1: it tests the delta itself and dies with the Change. It never runs another Case.
// The delta is the behaviour that does not exist on main: the check reports a fact for each learning that breaks the standard.
// It uses its own fixture and the one entry point, and is open (RED) until the check does what the standard says.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const entry = join(import.meta.dirname, '..', '..', '..', '13-source', 'skill', 'scripts', 'kaal-learns.ts');

function report(files: Record<string, string>): { records: number; facts: { code: string; file?: string }[] } {
  assert.ok(existsSync(entry), 'the check does not exist on main: the gap is open');
  const root = mkdtempSync(join(tmpdir(), 'gap1-'));
  for (const [f, c] of Object.entries(files)) { mkdirSync(join(root, f, '..'), { recursive: true }); writeFileSync(join(root, f), c); }
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return JSON.parse(spawnSync(process.execPath, [entry, 'check', root, '--json'], { encoding: 'utf8', env }).stdout);
}

test('GAP1 is closed: a learning of an unknown kind is reported, a conforming one is not, and no learnings is a fact', () => {
  const ok = '---\nid: RT1\nguid: 8f5c2f0e-1111-4c1d-9a55-0b1f0c1d2e3f\n---\n';
  const found = report({ '20-learnings/retros/RT1.md': ok, '20-learnings/ideas/I1.md': ok });
  assert.deepEqual(found.facts.map((f) => f.code), ['unknown-kind']);
  assert.deepEqual(report({ 'README.md': 'x' }).facts.map((f) => f.code), ['no-learnings']);
});
