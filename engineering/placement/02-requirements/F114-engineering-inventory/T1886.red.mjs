// Case engineering/T1886 tests: engineering/F114
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FILES, repo, runCensus } from './fixture.mjs';
export const id = 'engineering/T1886';
export const tests = ['engineering/F114'];
export const title = 'with --against the census lists what is unlisted and what is absent, says UNKNOWN for either and PASS when every folder is listed, never FAIL, and exits 2 on an unreadable inventory';
export async function run() {
  const dir = repo(FILES);
  const write = (entries) => { const p = join(dir, 'inventory.json'); writeFileSync(p, JSON.stringify({ entries })); return p; };
  const all = ['a', 'b', 'core', 'root-files'].map((folder) => ({ folder }));
  const pass = runCensus([dir, '--against', write(all)]);
  assert.equal(pass.code, 0, `a fully listed engineering/ is not PASS: ${pass.out}`);
  assert.equal(pass.json.verdict, 'PASS');
  assert.deepEqual([pass.json.unlisted, pass.json.absent], [[], []]);
  const gaps = runCensus([dir, '--against', write([{ folder: 'a' }, { folder: 'core' }, { folder: 'root-files' }, { folder: 'gone' }])]);
  assert.equal(gaps.code, 2, `a gap is not UNKNOWN (exit 2): ${gaps.out}`);
  assert.equal(gaps.json.verdict, 'UNKNOWN');
  assert.deepEqual(gaps.json.unlisted, ['b'], 'the unlisted folder is not named');
  assert.deepEqual(gaps.json.absent, ['gone'], 'the absent entry is not named');
  const unreadable = runCensus([dir, '--against', join(dir, 'nope.json')]);
  assert.equal(unreadable.code, 2, 'an unreadable inventory is not UNKNOWN');
  assert.equal(unreadable.json.verdict, 'UNKNOWN');
}
