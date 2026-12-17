/*---
id: TC83
guid: 9055b10e-6bcb-420e-899a-81160343c102
verifies: [b28b2755-0b8d-4198-ad26-803d252df131]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import { builtPackage } from './fixtures/built.ts';

const root = new URL('../../', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
// The relative targets of a Markdown file's links (no scheme, no anchor-only link), resolved from the folder the reader finds the file in.
const links = (file: string, base: string): string[] =>
  [...readFileSync(file, 'utf8').matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)].map((m) => m[1]).filter((target) => !/^[a-z][a-z0-9+.-]*:/i.test(target)).map((target) => resolve(base, target));
const declared = (): string | undefined => {
  const source = manifest.kaalBuild?.agents?.source;
  return typeof source === 'string' ? resolve(root, source) : undefined;
};

test('the package declares the source of its consumer AGENTS.md, a regular file inside the package that is not the development AGENTS.md', () => {
  const file = declared();
  assert.ok(file, 'kaalBuild.agents.source is declared');
  assert.ok(!relative(root, file).startsWith('..'), 'the source is inside the package');
  assert.ok(existsSync(file) && statSync(file).isFile(), 'the source is a regular file');
  assert.notEqual(file, join(root, 'AGENTS.md'), 'the development AGENTS.md is never the consumer file');
});

test('the consumer file is not a copy of the development file, and the tarball still lists AGENTS.md', () => {
  const file = declared();
  assert.ok(file && existsSync(file), 'the consumer source exists');
  assert.notEqual(readFileSync(file, 'utf8'), readFileSync(join(root, 'AGENTS.md'), 'utf8'), 'two different files for two different readers');
  assert.ok((manifest.files as string[]).includes('AGENTS.md'), 'files lists AGENTS.md, which Pick fills from the declared source');
});

test('every link of the consumer AGENTS.md exists in the delivered package, where the file sits beside skills/', () => {
  const file = declared();
  assert.ok(file && existsSync(file), 'the consumer source exists');
  const delivered = builtPackage();
  const found = links(file, delivered);
  assert.ok(found.length > 0, 'the consumer file points at the Skill');
  for (const target of found) assert.ok(existsSync(target), `${relative(delivered, target)} exists in the delivered package`);
});

test('every link of the development AGENTS.md exists in the source package, where the file sits at the root', () => {
  const found = links(join(root, 'AGENTS.md'), root);
  assert.ok(found.length > 0, 'the development file points at something');
  for (const target of found) assert.ok(existsSync(target), `${relative(root, target)} exists in the source package`);
});
