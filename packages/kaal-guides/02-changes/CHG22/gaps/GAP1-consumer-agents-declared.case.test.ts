/*---
id: TC80
guid: 2889d096-6897-415c-b924-fdd41d719760
verifies: [ed09b41e-e24d-4c00-bbda-7aeb0aaf8a6e]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import { builtPackage } from '../../../11-requirements/test-cases/fixtures/built.ts';

const root = new URL('../../../', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
// The relative targets of a Markdown file's links (no scheme, no anchor-only link), resolved from the folder the reader finds the file in.
const links = (file: string, base: string): string[] =>
  [...readFileSync(file, 'utf8').matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)].map((m) => m[1]).filter((target) => !/^[a-z][a-z0-9+.-]*:/i.test(target)).map((target) => resolve(base, target));
const declared = (): string | undefined => {
  const source = manifest.kaalBuild?.agents?.source;
  return typeof source === 'string' ? resolve(root, source) : undefined;
};

test('GAP1: the package declares the source of its consumer AGENTS.md, a regular file inside the package that is not the development AGENTS.md', () => {
  const file = declared();
  assert.ok(file, 'kaalBuild.agents.source is declared');
  assert.ok(!relative(root, file).startsWith('..'), 'the source is inside the package');
  assert.ok(existsSync(file) && statSync(file).isFile(), 'the source is a regular file');
  assert.notEqual(file, join(root, 'AGENTS.md'), 'the development AGENTS.md is never the consumer file');
});

test('GAP1: the consumer file is not a copy of the development file, and the tarball still lists AGENTS.md', () => {
  const file = declared();
  assert.ok(file && existsSync(file), 'the consumer source exists');
  assert.notEqual(readFileSync(file, 'utf8'), readFileSync(join(root, 'AGENTS.md'), 'utf8'), 'two different files for two different readers');
  assert.ok((manifest.files as string[]).includes('AGENTS.md'), 'files lists AGENTS.md, which Pick fills from the declared source');
});
