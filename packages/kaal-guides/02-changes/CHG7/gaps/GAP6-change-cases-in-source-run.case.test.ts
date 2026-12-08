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

// Every Case file of the package: wherever it lives, except the installed rules suite and built or installed trees.
const cases = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.test\.ts$/.test(entry.name) && !entry.parentPath.includes('node_modules') && !entry.parentPath.includes(`${sep}dist`) && !/skill-rules\.test\.ts$/.test(entry.name))
  .map((entry) => relative(root, join(entry.parentPath, entry.name)).split(sep).join('/'));
const under = (folders: string[]) => cases.filter((file) => folders.some((folder) => file.startsWith(folder + '/')));
const changeCases = under(['02-changes', '03-changes']);
const releaseCases = under(['02-releases']);
const sourceCases = cases.filter((file) => !changeCases.includes(file) && !releaseCases.includes(file));

test('GAP6: test:source, test:changes and test:releases exist and the plain test stays plain', () => {
  for (const name of ['test:source', 'test:changes', 'test:releases']) assert.ok(pkg.scripts?.[name], `${name} exists`);
  assert.equal(pkg.scripts?.test, 'node --test', 'test stays plain node --test');
});

test('GAP6: the split is by whole folder and covers every Case once', () => {
  assert.ok(changeCases.length > 0 && sourceCases.length > 0, 'Change Cases and solution Cases both exist');
  const source: string = pkg.scripts?.['test:source'] ?? '';
  const changes: string = pkg.scripts?.['test:changes'] ?? '';
  const releases: string = pkg.scripts?.['test:releases'] ?? '';
  assert.match(changes, /02-changes/, 'test:changes runs the Change folder');
  assert.ok(!/02-releases/.test(changes), 'test:changes does not run the releases folder');
  assert.match(releases, /02-releases/, 'test:releases runs the releases folder');
  assert.ok(!/02-changes/.test(releases), 'test:releases does not run the Change folder');
  assert.match(source, /02-changes/, 'test:source names the Change folder it leaves out');
  assert.match(source, /02-releases/, 'test:source names the releases folder it leaves out');
  assert.ok(!/skill-rules/.test(source + changes + releases), 'the rules suite is in none of them');
  // One node command, so runner arguments reach it: no pipe, `&` or `;` outside a quoted glob (an exclusion glob such as "!(a|b)/**" holds a `|`).
  for (const script of [source, changes, releases]) assert.match(script, /^node (?:"[^"]*"|[^|&;"])*$/, 'a script is one node command, so runner arguments reach it');
  assert.equal(changeCases.length + releaseCases.length + sourceCases.length, cases.length, 'every Case is in exactly one of the three');
});

test('GAP6: no solution Case lives inside a Change folder', () => {
  const misplaced = changeCases.filter((file) => !/\/(gaps|blocks)\//.test(file));
  assert.deepEqual(misplaced, [], 'every Case under 02-changes is a gap or block Case');
});
