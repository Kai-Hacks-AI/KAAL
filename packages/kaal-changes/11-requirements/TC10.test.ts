/*---
id: TC10
guid: f4f9baea-abd6-403b-bff3-36aa1e407285
verifies: [6ea922de-25fc-4abb-b5ca-81bb5f34d78c]
---*/
// Target Case of REQ10: the command offers help, rejects what it does not know with exit 3 and speaks the SHARES result.
// RED at this PLAN: the command and the moved Skill do not exist yet. It verifies through the public interface (the command as a
// consumer runs it) and reads no internals. Fixtures are built at run time. It runs no other Case.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const skill = join(import.meta.dirname, '..', '13-source', 'skills', 'kaal-changes');
const script = join(skill, 'scripts', 'kaal-changes.ts');
function run(...args: string[]) {
  assert.ok(existsSync(script), 'the Skill ships the script kaal-changes under scripts/');
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}
const md = (id: string) => `---\nid: ${id}\nguid: ${randomUUID()}\n---\n`;
function pkg(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'tc-'));
  for (const [f, id] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), md(id)); }
  return root;
}

test('TC10: help and no argument print the help and exit 0, naming the three commands', () => {
  for (const args of [[], ['help']]) {
    const r = run(...args);
    assert.equal(r.code, 0);
    for (const word of ['kaal-changes', 'check', 'verify self']) assert.ok(r.out.includes(word), `the help names ${word}`);
  }
});

test('TC10: a command it does not know is an ERROR (exit 3), never PASS, and the result speaks SHARES', () => {
  const r = run('nonsense');
  assert.equal(r.code, 3);
  const result = JSON.parse(r.out);
  assert.equal(result.schema, 'kaal-shares/result@1');
  assert.equal(result.execution, 'ERROR');
});
