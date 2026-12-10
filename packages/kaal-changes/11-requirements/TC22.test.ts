/*---
id: TC22
guid: 2da619bb-790c-4b95-943a-e1656401e95e
verifies: [c3f69098-3aec-4f66-b5f3-1a012a0a0e1e]
---*/
// Target Test Case of REQ18: each index names everything its folder holds, and nothing that is not there.
// RED at this PLAN: the indexes name only part of the package. It reads the package as a consumer would and runs no other Test Case.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const pkgRoot = join(import.meta.dirname, '..');
const links = (text: string) => [...text.matchAll(/\]\(([^)#]+?)(?:#[^)]*)?\)/g)].map((m) => m[1]!);

test('TC22: the requirements index links every requirement file of its folder', () => {
  const dir = join(pkgRoot, '11-requirements');
  const index = links(readFileSync(join(dir, 'requirements.md'), 'utf8'));
  const files = readdirSync(dir).filter((f) => /^(REQ|NFR)\d+\.md$/.test(f));
  assert.deepEqual(files.filter((f) => !index.includes(f)), [], 'every REQ and NFR file is linked');
});

test('TC22: the architecture index links every component file and names no path that does not exist', () => {
  const dir = join(pkgRoot, '12-architecture');
  const index = links(readFileSync(join(dir, 'architecture.md'), 'utf8'));
  const files = readdirSync(join(dir, 'components')).filter((f) => f.endsWith('.md'));
  assert.deepEqual(files.filter((f) => !index.some((l) => l.endsWith(`components/${f}`))), [], 'every component file is linked');
  assert.deepEqual(index.filter((l) => !/^https?:/.test(l) && !existsSync(join(dir, l))), [], 'no link names a path that does not exist');
});
