/*---
id: TC18
guid: a4d8467d-c4a7-4102-b92b-8f3f420d7653
verifies: [87fb464c-b0e9-4bec-8393-e157366c4eb4]
---*/
// Target Case of REQ15: the release is carried as written, never validated or resolved, and null when absent.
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

test('TC18: the release is carried as written and is null when absent', async () => {
  const mod: any = await import('../13-source/skills/kaal-changes/libs/record.ts');
  const root = pkg({ '02-changes/CHG1/change.md': meta('CHG1', 'release: anything-the-consumer-wrote\n'), '02-changes/CHG2/change.md': meta('CHG2') });
  const all = mod.records(root);
  assert.deepEqual(all.map((c: any) => [c.id, c.release]), [['CHG1', 'anything-the-consumer-wrote'], ['CHG2', null]]);
});

test('TC18: an opaque pointer is never resolved: it need not be a guid or exist anywhere', async () => {
  const mod: any = await import('../13-source/skills/kaal-changes/libs/record.ts');
  const all = mod.records(pkg({ '02-changes/CHG1/change.md': meta('CHG1', 'release: not even a guid, 0.0.1-rc.0 route\n') }));
  assert.equal(all[0].release, 'not even a guid, 0.0.1-rc.0 route');
});
