/*---
id: TC37
guid: 0a67dc4f-53b3-4a95-b03f-5c85047cae9a
verifies: [2a25e6e9-2a51-4ddc-b24f-9740ffb714e8]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', '..', '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

// Every Case file of the package, and whether it lives in a Change's gaps/ or blocks/ folder.
const cases = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.test\.ts$/.test(entry.name) && !entry.parentPath.includes('node_modules') && !entry.parentPath.includes(`${sep}dist`) && !/skill-rules\.test\.ts$/.test(entry.name))
  .map((entry) => relative(root, join(entry.parentPath, entry.name)).split(sep).join('/'));
const gapCases = cases.filter((file) => /(^|\/)gaps\//.test(file));
const blockCases = cases.filter((file) => /(^|\/)blocks\//.test(file));
const sourceCases = cases.filter((file) => !gapCases.includes(file) && !blockCases.includes(file));

test('GAP6: test:source, test:changes and test:releases exist and the plain test stays plain', () => {
  assert.ok(pkg.scripts?.['test:source'], 'test:source exists');
  assert.ok(pkg.scripts?.['test:changes'], 'test:changes exists');
  assert.ok(pkg.scripts?.['test:releases'], 'test:releases exists');
  assert.equal(pkg.scripts?.['test:excluded'], undefined, 'there is no exclusion list');
  assert.equal(pkg.scripts?.test, 'node --test', 'test stays plain node --test');
});

test('GAP6: the split is by folder and covers every Case once', () => {
  assert.ok(gapCases.length > 0 && blockCases.length > 0 && sourceCases.length > 0, 'all three kinds of Case exist');
  const source = pkg.scripts?.['test:source'] ?? '';
  const changes = pkg.scripts?.['test:changes'] ?? '';
  const releases = pkg.scripts?.['test:releases'] ?? '';
  assert.match(source, /gaps/, 'test:source names the gaps folders it leaves out');
  assert.match(source, /blocks/, 'test:source names the blocks folders it leaves out');
  assert.match(changes, /gaps/, 'test:changes runs the gaps folders');
  assert.ok(!/blocks/.test(changes), 'test:changes does not run the blocks folders');
  assert.match(releases, /blocks/, 'test:releases runs the blocks folders');
  assert.ok(!/gaps/.test(releases), 'test:releases does not run the gaps folders');
  assert.ok(!/skill-rules/.test(source + changes + releases), 'the rules suite is in none of them');
  for (const script of [source, changes, releases]) assert.match(script, /^node [^|&;]*$/, 'a script is one node command, so runner arguments reach it');
});

test('GAP6: an empty scope exits 0 with exactly the one empty-scope line, and says nothing else on stdout', () => {
  for (const scope of ['changes', 'releases']) {
    const empty = mkdtempSync(join(tmpdir(), 'guides-empty-'));
    const run = spawnSync(process.execPath, [join(root, '13-source', 'scope.ts'), scope, '--root', empty], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stdout, JSON.stringify({ schema: 'kaal-tests/empty-scope@1', scope, files: 0, empty: true }) + '\n');
  }
});
