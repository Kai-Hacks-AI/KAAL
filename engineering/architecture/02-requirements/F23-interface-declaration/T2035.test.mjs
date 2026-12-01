// Case architecture/T2035 tests: architecture/F23
import assert from 'node:assert/strict';
import { readInterface } from '../../../../packages/kaal-architecture/lib/records.mjs';
export const id = 'architecture/T2035';
export const tests = ['architecture/F23'];
export const title = 'readInterface returns the entries of a format-neutral declaration and names a problem for an empty one, an unknown kind, a missing observable result and a source path or language construct as a name';
export function run() {
  const ok = readInterface('# A\n\n## Interface\n\n- command sha256: prints a digest and the file name\n- operation verify: ends in verified, failed or cannot verify\n- format record: one JSON object per line\n');
  assert.deepEqual(ok.problems, []);
  assert.deepEqual(ok.entries.map((e) => [e.kind, e.name]), [['command', 'sha256'], ['operation', 'verify'], ['format', 'record']]);
  const bad = (md) => readInterface(`## Interface\n${md}`).problems.length;
  assert.ok(readInterface('# A\nno section\n').problems.length > 0, 'no Interface section');
  assert.ok(bad('') > 0, 'empty declaration');
  assert.ok(bad('- widget x: does a thing\n') > 0, 'unknown kind');
  assert.ok(bad('- command run:\n') > 0, 'no observable result');
  assert.ok(bad('- operation src/index.js: does a thing\n') > 0, 'source path as a name');
  assert.ok(bad('- operation export function run: does a thing\n') > 0, 'language construct as a name');
}
