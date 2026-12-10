/*---
id: TC17
guid: 829e2940-c0e4-4550-82d4-8086ae75279b
verifies: [f2f8cedd-4b41-4b9d-b458-18d4721d23c1]
---*/
// Target Case of REQ14: a Change record change.md holds the id, guid and optional release, and a folder without one is reported.
// RED at this PLAN: the record and its reading do not exist yet. It verifies through the public check and record reader and reads no
// internals. Fixtures are built at run time. It runs no other Case.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const meta = (id: string, extra = '') => `---\nid: ${id}\nguid: ${randomUUID()}\n${extra}---\n`;
function pkg(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'tc-'));
  for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }
  return root;
}

test('TC17: a Change with a record is identified by it, and a folder without one is reported as a fact', async () => {
  const { check } = await import('../13-source/skills/kaal-changes/libs/check.ts');
  const ok = check(pkg({ '02-changes/CHG1/change.md': meta('CHG1'), '02-changes/CHG1/plan.md': meta('PLN1') }));
  assert.deepEqual(ok.filter((f) => f.rule === 'REQ7' && f.element.endsWith('change.md') && f.found !== f.expected), []);
  const missing = check(pkg({ '02-changes/CHG1/plan.md': meta('PLN1') })).filter((f) => f.rule === 'REQ14');
  assert.equal(missing.length, 1, 'a record that is missing is a fact');
  assert.equal(missing[0].found, 'no change.md');
});
