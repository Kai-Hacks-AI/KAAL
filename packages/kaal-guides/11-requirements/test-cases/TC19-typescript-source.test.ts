/*---
id: TC19
guid: 3def5797-4f15-4fab-9e10-b80baa86c0bb
verifies: [b28b2755-0b8d-4198-ad26-803d252df131]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

// Hand-written code files of the package, outside installed dependencies, the vendored tarball and the eval fixtures (which are data).
function codeFiles(dir: string, found: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const rel = relative(pkg, path);
    if (name === 'node_modules' || name === 'vendor' || name === 'dist' || rel.includes(join('evals', 'files'))) continue;
    if (statSync(path).isDirectory()) codeFiles(path, found);
    else if (/\.(mjs|cjs|js)$/.test(name)) found.push(rel);
  }
  return found;
}

test('REQ6: the package declares a TypeScript build with its Skill', () => {
  assert.equal(manifest.kaalBuild?.language, 'typescript');
  assert.equal(manifest.kaalBuild?.skill?.name, 'kaal-guides');
  assert.equal(manifest.kaalBuild?.skill?.source, '13-source/skills/kaal-guides');
  const tsconfig = JSON.parse(readFileSync(join(pkg, manifest.kaalBuild?.project ?? 'tsconfig.json'), 'utf8'));
  assert.equal(tsconfig.compilerOptions?.erasableSyntaxOnly, true);
});

test('REQ6: the Skill source and its scripts are TypeScript', () => {
  const source = join(pkg, '13-source', 'skills', 'kaal-guides');
  assert.ok(existsSync(join(source, 'SKILL.md')), 'the Skill source is in 13-source');
  assert.ok(existsSync(join(source, 'scripts', 'kaal-guides.ts')), 'the command is TypeScript');
  assert.deepEqual(readdirSync(join(source, 'scripts')).filter((f) => !f.endsWith('.ts') && f !== 'AGENTS.md'), [], 'only TypeScript and its AGENTS.md in scripts');
  assert.ok(existsSync(join(source, 'scripts', 'AGENTS.md')), 'scripts/AGENTS.md carries the instructions for the scripts (REQ16)');
});

test('REQ6: no hand-written JavaScript code is kept, Cases included', () => {
  assert.deepEqual(codeFiles(pkg), [], 'JavaScript code files remain');
});

test('REQ6: the command is the built Skill script', () => {
  const bin = typeof manifest.bin === 'string' ? manifest.bin : manifest.bin?.['kaal-guides'];
  assert.equal(bin, 'skills/kaal-guides/scripts/kaal-guides.js');
});
