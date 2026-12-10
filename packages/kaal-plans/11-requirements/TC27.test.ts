/*---
id: TC27
guid: d0557a11-9581-41cf-9444-31285dbc5e07
verifies: [8785e3af-3f06-43d3-8bbe-2509727da5d2]
---*/
// The package declares test:source and test:changes (REQ13), and what they declare runs the intended Cases: the files each script's
// patterns expand to are compared with the Cases the package actually holds, found by walking it. Nothing is run (a Case that ran the
// scripts would run itself), so the evidence is coverage and separation, not wording.
// RED at PLAN: the package declares neither script yet (CHG6).
import assert from 'node:assert/strict';
import { globSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const scripts = (JSON.parse(readFileSync(join(own, 'package.json'), 'utf8')).scripts ?? {}) as Record<string, string>;

const isCase = (path: string) => /\.test\.(ts|mjs|js)$/.test(path);
const walk = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
  if (name === 'node_modules' || name === 'dist') return [];
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const held = walk(own).map((path) => relative(own, path).split('\\').join('/')).filter(isCase);
const fixtures = (path: string) => path.split('/').includes('fixtures');

// What `node --test <patterns>` runs: the patterns after the command, expanded from the package folder.
const expand = (script: string | undefined): string[] => {
  assert.ok(script, 'the script is declared');
  const patterns = [...script.matchAll(/"([^"]+)"|'([^']+)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]).filter((p) => /\.test\./.test(p));
  assert.ok(patterns.length, 'the script names the Cases it runs');
  return patterns.flatMap((pattern) => globSync(pattern, { cwd: own })).map((path) => path.split('\\').join('/')).sort();
};

test('TC27: test:source runs every Case outside the Changes and the fixtures, and nothing else', () => {
  const ran = expand(scripts['test:source']);
  const intended = held.filter((path) => !fixtures(path) && !path.startsWith('02-changes/')).sort();
  assert.ok(intended.length > 0);
  assert.deepEqual(ran, intended);
});

test('TC27: test:changes runs every Case under the changes folder and nothing else', () => {
  const ran = expand(scripts['test:changes']);
  const intended = held.filter((path) => !fixtures(path) && path.startsWith('02-changes/')).sort();
  assert.ok(intended.length > 0);
  assert.deepEqual(ran, intended);
});

test('TC27: the two scripts are disjoint and together run every Case that is not a fixture', () => {
  const source = expand(scripts['test:source']);
  const changes = expand(scripts['test:changes']);
  assert.deepEqual(source.filter((path) => changes.includes(path)), []);
  assert.deepEqual([...source, ...changes].sort(), held.filter((path) => !fixtures(path)).sort());
});
