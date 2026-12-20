/*---
id: TC83
guid: 17b969a9-66a8-4012-9b8d-ff196e376b69
verifies: [f10258b9-0a15-40f3-b1ae-025121b2cbaa]
---*/
import assert from 'node:assert/strict';
import { lstatSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const source = manifest.kaalBuild?.agents?.source as string | undefined;

test('GAP1: the build declares the consumer AGENTS.md', () => {
  assert.equal(typeof source, 'string', 'kaalBuild.agents.source is declared');
});

test('GAP1: the declared source is a regular file inside the package, not the development AGENTS.md', () => {
  assert.equal(typeof source, 'string', 'declared');
  const file = resolve(root, source as string);
  assert.ok(!relative(root, file).startsWith('..'), 'inside the package');
  assert.ok(lstatSync(file).isFile(), 'a regular file');
  assert.notEqual(file, join(root, 'AGENTS.md'), 'not the development AGENTS.md');
  assert.notEqual(readFileSync(file, 'utf8'), readFileSync(join(root, 'AGENTS.md'), 'utf8'), 'its content is not the development file');
});

test('GAP1: the consumer file guides a consumer of the delivered package', () => {
  assert.equal(typeof source, 'string', 'declared');
  const text = readFileSync(resolve(root, source as string), 'utf8');
  assert.match(text, /kaal-packages/, 'names the command');
  for (const verb of ['pick', 'pack', 'ship', 'confirm', 'list']) assert.match(text, new RegExp('\\b' + verb + '\\b'), 'names ' + verb);
});

test('GAP1: the consumer file is written for independent consumers, not for developers of the KAAL repository', () => {
  assert.equal(typeof source, 'string', 'declared');
  const text = readFileSync(resolve(root, source as string), 'utf8');
  assert.doesNotMatch(text, /\.github\/|engineering\/|03-changes|11-requirements|PLAN-only|collector|\bWIRE\b/, 'no development-repository vocabulary');
  assert.match(text, /authoriz/i, 'states the authorization boundary');
  assert.match(text, /UNKNOWN/, 'states how UNKNOWN is read');
});
