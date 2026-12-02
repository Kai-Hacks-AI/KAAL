// Case engineering/T2026 tests: engineering/F268
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const JUDGE = join(repo, 'engineering/placement/git-boundary/judge.mjs');
export const id = 'engineering/T2026';
export const tests = ['engineering/F268'];
export const title = 'no git outside Hosting: a clean source passes, a listed one passes, a new one fails, a stale allowance fails, growth fails without an Owner exception, an unreadable file is UNKNOWN';
export async function run() {
  assert.ok(existsSync(JUDGE), 'engineering/placement/git-boundary/judge.mjs does not exist');
  const { judgeGitBoundary } = await import(pathToFileURL(JUDGE).href);
  const dirty = "import { spawnSync } from 'node:child_process';\nspawnSync('git', ['status']);\n";
  const clean = "import { executeSync } from '@kaihacksai/kaal-hosting';\n";
  const f = (path, text) => ({ path, text });
  const allowed = ['a.mjs'];
  const ok = { files: [f('a.mjs', dirty), f('b.mjs', clean)], allowed, previous: allowed };
  assert.equal(judgeGitBoundary(ok).verdict, 'PASS');
  assert.equal(judgeGitBoundary({ ...ok, files: [...ok.files, f('c.mjs', dirty)] }).verdict, 'FAIL', 'a new source with git fails');
  assert.equal(judgeGitBoundary({ ...ok, files: [f('a.mjs', clean), f('b.mjs', clean)] }).verdict, 'FAIL', 'a listed source that is now clean is a stale allowance');
  assert.equal(judgeGitBoundary({ ...ok, files: [f('b.mjs', clean)] }).verdict, 'FAIL', 'a listed source that is gone is stale');
  const grown = { files: [f('a.mjs', dirty), f('c.mjs', dirty)], allowed: ['a.mjs', 'c.mjs'], previous: allowed };
  assert.equal(judgeGitBoundary(grown).verdict, 'FAIL', 'a name added to the list fails, a PLAN cannot grow it');
  assert.equal(judgeGitBoundary({ ...grown, exceptions: ['c.mjs'] }).verdict, 'PASS', 'an explicit Owner exception allows it');
  assert.equal(judgeGitBoundary({ ...ok, files: [f('a.mjs', dirty), { path: 'b.mjs' }] }).verdict, 'UNKNOWN', 'an unreadable file is UNKNOWN');
  assert.equal(judgeGitBoundary({ ...ok, previous: undefined }).verdict, 'UNKNOWN', 'an unreadable previous list is UNKNOWN');
}
