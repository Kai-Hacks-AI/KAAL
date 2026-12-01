// Case engineering/T2033 tests: engineering/F273
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const FILE = 'packages/kaal-engineering/13-source/controls/registry-run.mjs';
export const id = 'engineering/T2033';
export const tests = ['engineering/F273'];
export const title = 'registry-run imports registryAt from the Controls library, never from the git-running shim';
export async function run() {
  const text = readFileSync(join(repo, FILE), 'utf8');
  const imports = [...text.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(imports.some((p) => /kaal-controls\/scripts\/lib\/registry\.mjs$/.test(p) || /kaal-controls\/skills\/kaal-controls\/scripts\/lib\/registry\.mjs$/.test(p)), 'registry-run.mjs does not import the library lib/registry.mjs');
  assert.ok(!imports.some((p) => /scripts\/registry\.mjs$/.test(p) && !/\/lib\/registry\.mjs$/.test(p)), 'registry-run.mjs still imports the shim scripts/registry.mjs');
}
