// Case engineering/T1977 tests: engineering/F267
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const SCOPE = join(repo, 'engineering/placement/package-scope/scope.mjs');
export const id = 'engineering/T1977';
export const tests = ['engineering/F267'];
export const title = 'package names: scoped passes, a listed unscoped name passes, a new unscoped name fails, a stale allowance fails, a missing name is UNKNOWN';
export async function run() {
  assert.ok(existsSync(SCOPE), 'engineering/placement/package-scope/scope.mjs does not exist');
  const { judgeScope } = await import(pathToFileURL(SCOPE).href);
  const allowed = ['kaal-core', 'kaal-graph'];
  assert.equal(judgeScope({ names: ['@kaihacksai/kaal-guard', 'kaal-core', 'kaal-graph'], allowed }).verdict, 'PASS');
  assert.equal(judgeScope({ names: ['@kaihacksai/kaal-guard', 'kaal-core', 'kaal-graph', 'kaal-new'], allowed }).verdict, 'FAIL', 'a new unscoped name fails');
  assert.equal(judgeScope({ names: ['@kaihacksai/kaal-guard', '@kaihacksai/kaal-core', 'kaal-graph'], allowed }).verdict, 'FAIL', 'a listed name that is now scoped is stale');
  assert.equal(judgeScope({ names: ['kaal-core'], allowed }).verdict, 'FAIL', 'a listed name that is gone is stale');
  assert.equal(judgeScope({ names: ['kaal-core', undefined, 'kaal-graph'], allowed }).verdict, 'UNKNOWN', 'a missing name is UNKNOWN');
}
