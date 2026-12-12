/*---
id: TC81
guid: 5616dccc-e765-439e-bef1-9a80ff1991e1
verifies: [6121075f-7241-4955-b8d4-26f421c796a2]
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

test('GAP2: every link of the consumer AGENTS.md exists in the delivered package, where the file sits beside skills/', () => {
  const file = declared();
  assert.ok(file && existsSync(file), 'the consumer source exists');
  const delivered = builtPackage();
  const found = links(file, delivered);
  assert.ok(found.length > 0, 'the consumer file points at the Skill');
  for (const target of found) assert.ok(existsSync(target), `${relative(delivered, target)} exists in the delivered package`);
});

test('GAP2: every link of the development AGENTS.md exists in the source package, where the file sits at the root', () => {
  const found = links(join(root, 'AGENTS.md'), root);
  assert.ok(found.length > 0, 'the development file points at something');
  for (const target of found) assert.ok(existsSync(target), `${relative(root, target)} exists in the source package`);
});
