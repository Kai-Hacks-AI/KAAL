/*---
id: TC7
guid: 9960a2d8-a476-4f17-9922-8c36db99a68e
verifies: [be5e22de-4adf-4841-abdd-38c834a70682]
---*/
// Pass criterion: The source imports only node:*, its own files, kaal-hosts or kaal-shares, has no OS-specific or direct Git/GitHub code and no decision field, and Node is at least 24.
// Target Case: it lives in the solution, verifies targets only and outlives the Change. Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const src = join(import.meta.dirname, '..', '13-source', 'scripts');

test('NFR1: judgement without decision authority, independent and portable', () => {
  assert.ok(Number(process.versions.node.split('.')[0]) >= 24, 'Node >=24');
  assert.ok(existsSync(src), '13-source/scripts exists');
  const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts'));
  assert.ok(files.length > 0, 'there is source to review');
  for (const f of files) {
    const text = readFileSync(join(src, f), 'utf8');
    for (const m of text.matchAll(/from\s+['"]([^'"]+)['"]/g)) assert.ok(m[1].startsWith('node:') || m[1].startsWith('.') || m[1] === '@kaihacksai/kaal-hosts' || m[1] === '@kaihacksai/kaal-shares', `${f} imports only node:*, its own files, kaal-hosts or kaal-shares (${m[1]})`);
    assert.ok(!/process\.platform|win32|child_process|api\.github\.com|\bgit\s+(clone|push|fetch)\b/.test(text), `${f} has no OS-specific code and no direct Git or GitHub use`);
    assert.ok(!/\b(decision|verdict|pass|approve)\s*:/.test(text), `${f} writes no decision field`);
  }
});
