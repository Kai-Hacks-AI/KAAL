/*---
id: TC11
guid: d49d027b-5f73-46df-aa89-d93e2ae98a9b
verifies: [05ec15c1-fadb-4399-9062-4c81082337e0]
---*/
// Target Case of REQ11: check reports the REQ8 facts as a result without a verdict, UNKNOWN when no Change was found.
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

test('TC11: check reports the facts as a result with no verdict, whether or not they conform', () => {
  for (const files of [{ '02-changes/CHG1/plan.md': 'CHG1' }, { '02-changes/C1/plan.md': 'C1' }]) {
    const r = run('check', pkg(files));
    const result = JSON.parse(r.out);
    assert.equal(result.schema, 'kaal-shares/result@1');
    assert.equal(result.execution, 'COMPLETED');
    assert.equal(r.code, 0, 'a fact that differs is a fact, not FAIL');
    assert.ok(Array.isArray(result.detail.facts) && result.detail.facts.length > 0);
    for (const f of result.detail.facts) assert.deepEqual(Object.keys(f).sort(), ['element', 'expected', 'found', 'rule']);
  }
});

test('TC11: a package with no Change is UNKNOWN (exit 2), nothing was observed', () => {
  const r = run('check', pkg({ '11-requirements/REQ1.md': 'REQ1' }));
  assert.equal(r.code, 2);
});
