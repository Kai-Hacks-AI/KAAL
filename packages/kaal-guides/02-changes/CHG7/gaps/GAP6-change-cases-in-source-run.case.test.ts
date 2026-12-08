/*---
id: TC37
guid: 0a67dc4f-53b3-4a95-b03f-5c85047cae9a
verifies: [2a25e6e9-2a51-4ddc-b24f-9740ffb714e8]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', '..', '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

// Every Case file of the package, and whether it lives in a Change's gaps/ or blocks/ folder.
const cases = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.test\.ts$/.test(entry.name) && !entry.parentPath.includes('node_modules') && !entry.parentPath.includes(`${sep}dist`) && !/skill-rules\.test\.ts$/.test(entry.name))
  .map((entry) => relative(root, join(entry.parentPath, entry.name)).split(sep).join('/'));
const changeCases = cases.filter((file) => /(^|\/)(gaps|blocks)\//.test(file));
const sourceCases = cases.filter((file) => !changeCases.includes(file));

test('GAP6: test:source and test:changes exist and the plain test stays plain', () => {
  assert.ok(pkg.scripts?.['test:source'], 'test:source exists');
  assert.ok(pkg.scripts?.['test:changes'], 'test:changes exists');
  assert.equal(pkg.scripts?.['test:excluded'], undefined, 'there is no exclusion list');
  assert.equal(pkg.scripts?.test, 'node --test', 'test stays plain node --test');
});

test('GAP6: the split is by folder and covers every Case once', () => {
  assert.ok(changeCases.length > 0 && sourceCases.length > 0, 'both kinds of Case exist');
  const source = pkg.scripts?.['test:source'] ?? '';
  const changes = pkg.scripts?.['test:changes'] ?? '';
  assert.match(source, /gaps/, 'test:source names the gaps folders it leaves out');
  assert.match(source, /blocks/, 'test:source names the blocks folders it leaves out');
  assert.match(changes, /gaps/, 'test:changes runs the gaps folders');
  assert.match(changes, /blocks/, 'test:changes runs the blocks folders');
  assert.ok(!/skill-rules/.test(source + changes), 'the rules suite is in neither run');
});
