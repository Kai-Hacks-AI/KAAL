/*---
id: TC64
guid: 8f3d6b15-2a90-4c7e-b4d1-0e5a9c7f2d68
verifies: [d09f4a63-1e7b-4825-b3c8-5a0e6d7f1c94]
---*/
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url).pathname;
const DOUBLES = /fixtures\/(registry|destination)\.[cm]?[jt]s/;
const caseFiles = readdirSync(root, { recursive: true, withFileTypes: false })
  .map(String)
  .filter(name => /\.test\.[cm]?[jt]s$/.test(name) && !name.includes('node_modules') && !name.startsWith('02-changes') && !name.startsWith('03-changes'));

function labelOf(text: string): string[] | undefined {
  const front = /^\/\*---\n([\s\S]*?)\n---\*\//.exec(text)?.[1] ?? '';
  const line = /^target:\s*\[([^\]]*)\]\s*$/m.exec(front)?.[1];
  return line === undefined ? undefined : line.split(',').map(value => value.trim()).filter(Boolean);
}

test('TC64 verifies CHG27/GAP2: every Case that imports a test double declares target, with valid values', () => {
  const missing: string[] = [];
  for (const name of caseFiles) {
    const text = readFileSync(join(root, name), 'utf8');
    if (!DOUBLES.test(text)) continue;
    const target = labelOf(text);
    if (!target || target.length === 0) missing.push(name);
    else for (const value of target) assert.ok(['fake', 'real'].includes(value), `${name}: "${value}" is not a target`);
  }
  assert.deepEqual(missing, [], 'Cases that use a double and declare no target');
});

test('TC64 verifies CHG27/GAP2: a Case that supports real imports no double', () => {
  const lying: string[] = [];
  for (const name of caseFiles) {
    const text = readFileSync(join(root, name), 'utf8');
    if (labelOf(text)?.includes('real') && DOUBLES.test(text)) lying.push(name);
  }
  assert.deepEqual(lying, []);
});
