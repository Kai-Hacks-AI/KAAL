// Case engineering/T1963 tests: engineering/F264
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const file = join(repo, 'engineering/placement/drift/files.mjs');
export const id = 'engineering/T1963';
export const tests = ['engineering/F264'];
export const title = 'the file comparison answers one finding per path and never reports an unreadable path as same';
export async function run() {
  assert.ok(existsSync(file), 'engineering/placement/drift/files.mjs does not exist');
  const { compareFiles } = await import(pathToFileURL(file).href);
  const pairs = [{ source: 's/a', target: 't/a' }, { source: 's/b', target: 't/b' }, { source: 's/c', target: 't/c' }, { source: 's/d', target: 't/d' }];
  const text = { 's/a': 'A', 't/a': 'A', 's/b': 'B', 't/b': 'B2', 's/c': 'C' };
  const read = (p) => { if (p === 's/d') throw new Error('unreadable'); return text[p] ?? null; };
  const got = compareFiles({ pairs, read });
  assert.deepEqual(got.map((f) => f.path).sort(), ['t/a', 't/b', 't/c', 't/d'], 'one finding per path, none dropped after a difference');
  const by = Object.fromEntries(got.map((f) => [f.path, f.state]));
  assert.deepEqual(by, { 't/a': 'same', 't/b': 'differs', 't/c': 'missing', 't/d': 'unreadable' });
  assert.equal(typeof compareFiles.then, 'undefined', 'synchronous');
}
