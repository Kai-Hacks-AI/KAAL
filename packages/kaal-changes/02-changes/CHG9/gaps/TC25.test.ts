/*---
id: TC25
guid: c239e732-b98e-4e25-a3f8-27947f739d34
verifies: [29756571-ca62-40e5-bf9b-36d272e1f3e2]
---*/
// Change Test Case of CHG9: it verifies the delta of GAP3 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the indexes link the requirements and components they did not.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('TC25: the indexes name what they did not: REQ10 to REQ18 and the command, record and check components', () => {
  const reqs = readFileSync(join(pkg, '11-requirements', 'requirements.md'), 'utf8');
  for (let n = 10; n <= 18; n++) assert.ok(reqs.includes(`REQ${n}.md`), `requirements.md links REQ${n}`);
  const arch = readFileSync(join(pkg, '12-architecture', 'architecture.md'), 'utf8');
  for (const c of ['command.md', 'record.md', 'check.md']) assert.ok(arch.includes(`components/${c}`), `architecture.md links ${c}`);
});
