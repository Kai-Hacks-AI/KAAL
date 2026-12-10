/*---
id: TC13
guid: 86c9df03-cdd4-4b40-9c34-25cc4b888c8c
verifies: [f83a9295-fcae-438d-81fe-20c798d0532f]
---*/
// Target Case of REQ13: the Skill is self-contained and names CHG, GAP and BLK only.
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

test('TC13: the Skill source is self-contained: SKILL.md, a script and a library', () => {
  for (const p of ['SKILL.md', 'scripts/kaal-changes.ts', 'libs']) assert.ok(existsSync(join(skill, p)), `${p} exists in the Skill source`);
});

test('TC13: the Skill names CHG<n>, GAP<n>, BLK<n> and the commands, and no old form', async () => {
  const { readFileSync } = await import('node:fs');
  const text = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  for (const word of ['CHG<n>', 'GAP<n>', 'BLK<n>', 'kaal-changes check', 'verify self']) assert.ok(text.includes(word), `the Skill names ${word}`);
  assert.doesNotMatch(text, /\bC<n>|\bG<n>|\bB<n>/, 'no old id form');
});
