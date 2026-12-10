/*---
id: TC12
guid: 252c4ac4-1a19-444e-bc7d-7c6f19343010
verifies: [95f618e8-1fab-486a-abeb-c6e27285092b]
---*/
// Target Case of REQ12: verify self runs the shipped Cases and maps them to exit 0, 1 and 2.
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

test('TC12: verify self runs the shipped Cases and reports counts', () => {
  const r = run('verify', 'self');
  const result = JSON.parse(r.out);
  assert.equal(result.schema, 'kaal-shares/result@1');
  assert.ok(Number(result.detail.cases) > 0, 'it reports how many Cases it ran');
  assert.ok([0, 1].includes(r.code!), 'PASS or FAIL when Cases ran');
  assert.equal(r.code === 0, Number(result.detail.failed) === 0);
});

test('TC12: a wrong invocation is exit 3', () => {
  assert.equal(run('verify').code, 3);
  assert.equal(run('verify', 'other').code, 3);
});
