/*---
id: TC37
guid: 0a67dc4f-53b3-4a95-b03f-5c85047cae9a
verifies: [2a25e6e9-2a51-4ddc-b24f-9740ffb714e8]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', '..', '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

// The block Cases that need a supplier's Observer report, wherever a Change keeps them.
function supplierBlocks(): string[] {
  return readdirSync(join(root, '02-changes'), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /^BLK.*\.case\.test\.ts$/.test(entry.name))
    .filter((entry) => /KAAL_OBSERVER_REPORT/.test(readFileSync(join(entry.parentPath, entry.name), 'utf8')))
    .map((entry) => entry.name);
}

test('GAP6: test:source and test:excluded exist and the plain test stays plain', () => {
  assert.ok(pkg.scripts?.['test:source'], 'test:source exists');
  assert.ok(pkg.scripts?.['test:excluded'], 'test:excluded exists');
  assert.equal(pkg.scripts?.test, 'node --test', 'test stays plain node --test');
});

test('GAP6: test:excluded prints every supplier block as JSON with its reason', () => {
  const blocks = supplierBlocks();
  assert.ok(blocks.length > 0, 'the package has supplier blocks');
  const run = spawnSync('npm', ['run', '--silent', 'test:excluded'], { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' });
  assert.ok([0, 1, 2].includes(run.status ?? -1), 'exit is 0, 1 or 2: ' + run.stderr);
  const listed = JSON.parse(run.stdout) as { id: string; title: string; reason: string; outcome: string }[];
  for (const entry of listed) assert.ok(entry.id && entry.title && entry.reason && entry.outcome, 'each entry has id, title, reason, outcome');
  const text = JSON.stringify(listed);
  for (const block of blocks) assert.ok(text.includes(block.replace(/\.case\.test\.ts$/, '')) || listed.some((e) => e.title.includes(block)), `excluded list names ${block}`);
  assert.ok(listed.every((e) => /supplier/i.test(e.reason)), 'each reason says a supplier report is needed');
});
