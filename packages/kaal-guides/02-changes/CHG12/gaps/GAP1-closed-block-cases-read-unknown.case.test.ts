/*---
id: TC48
guid: 83a0cff3-86c7-4f85-9a1e-cfe7d3214c6a
verifies: [7bfd81c0-8060-4001-bf2d-b201cf3af774]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '../../..');
const RETIRED = { TC23: 'c2d840f4-22bf-4821-ab41-143388ce9ec6', TC32: '32c46489-4ab8-4567-a5fc-8f8ca281a681', TC11: '8222a55a-df1f-4b08-8bac-2a2cc3f9f938' };

const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  if (n === 'node_modules' || n === 'dist') return [];
  const p = join(dir, n);
  return statSync(p).isDirectory() ? files(p) : [p];
});

test('GAP1: TC23, TC32 and TC11 are retired from the package', () => {
  const cases = files(join(pkg, '02-changes')).filter((f) => f.endsWith('.case.test.ts'));
  const guids = cases.map((f) => /^\/\*---\nid: TC\d+\nguid: ([0-9a-f-]+)\n/.exec(readFileSync(f, 'utf8'))?.[1]);
  for (const [id, guid] of Object.entries(RETIRED)) assert.ok(!guids.includes(guid), `${id} is still present`);
});

test('GAP1: the learning is kept, and the CHG7 runners stay', () => {
  const retired = join(pkg, '02-changes/CHG12/retired.md');
  assert.ok(existsSync(retired), 'retired.md');
  const text = readFileSync(retired, 'utf8');
  for (const [id, guid] of Object.entries(RETIRED)) assert.ok(text.includes(guid), `retired.md names ${id}`);
  for (const f of ['discover.ts', 'run-changes.ts', 'run-releases.ts', 'run-source.ts']) assert.ok(existsSync(join(pkg, '02-changes/CHG7/blocks', f)), f);
});
