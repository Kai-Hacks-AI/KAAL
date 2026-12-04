/*---
id: P6
guid: 7d930a78-b64b-4009-8a81-9c6f0f4a9cc0
verifies: [b8019df1-a6e0-4d85-880d-fd44b7d5710c]
---*/
// the planning reference lists, in its frontmatter, what a gap and a block state
// RED at PLAN: the reference does not exist yet (G4).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { standard } from './conformance.ts';

const list = (front: string, key: string): string[] => {
  const m = new RegExp(`^${key}:\\s*\\[([^\\]]*)\\]`, 'm').exec(front);
  return m ? m[1].split(',').map((s) => s.trim()) : [];
};

test('P6: references/plan.md lists the gap keys and block fields', () => {
  assert.ok(existsSync(standard), 'the reference exists: 13-source/skill/references/plan.md');
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(standard, 'utf8'))?.[1] ?? '';
  assert.ok(list(front, 'gap').includes('targets'), 'frontmatter lists gap: [targets]');
  for (const f of ['Need', 'From', 'verifiedBy']) assert.ok(list(front, 'block').includes(f), `frontmatter lists block: [${f}]`);
});
