// Case engineering/T2144 tests: engineering/D7
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
export const id = 'engineering/T2144';
export const tests = ['engineering/D7'];
export const title = 'every package that carries a Case runner is a workspace or is named by a lane script';
export async function run() {
  const workspaces = new Set(JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8')).workspaces);
  const lanes = ['engineering/lanes', 'engineering/placement/lane'].flatMap((d) => (existsSync(join(repo, d)) ? readdirSync(join(repo, d)).filter((f) => f.endsWith('.mjs')).map((f) => readFileSync(join(repo, d, f), 'utf8')) : [])).join('\n');
  const unrun = readdirSync(join(repo, 'packages'))
    .filter((p) => existsSync(join(repo, 'packages', p, 'test/cases.test.mjs')))
    .filter((p) => !workspaces.has(`packages/${p}`) && !lanes.includes(p));
  assert.deepEqual(unrun, [], 'a package with a Case runner that no lane runs');
}
