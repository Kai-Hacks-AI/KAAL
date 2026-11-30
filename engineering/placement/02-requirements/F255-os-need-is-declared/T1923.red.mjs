// Case engineering/T1923 tests: engineering/F255
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const RECORD = join(repo, 'engineering/placement/os-need.json');
export const id = 'engineering/T1923';
export const tests = ['engineering/F255'];
export const title = 'every Hosting test file has one declared required platform set with a classification and a confidence, and the record names no absent file';
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
export async function run() {
  assert.ok(existsSync(RECORD), 'engineering/placement/os-need.json is absent');
  const record = JSON.parse(readFileSync(RECORD, 'utf8'));
  assert.equal(record.schema, 'kaal-engineering/os-need@1');
  const files = walk(join(repo, 'packages/kaal-hosting/04-test')).filter((f) => /\.test\.[mc]?[jt]s$/.test(f)).map((f) => relative(repo, f).split('\\').join('/')).sort();
  const listed = record.entries.map((e) => e.file);
  assert.deepEqual([...listed].sort(), files, 'the record and the Hosting test files differ');
  assert.equal(new Set(listed).size, listed.length, 'a file is listed twice');
  const ALL = ['linux', 'macos', 'windows'];
  for (const e of record.entries) {
    assert.ok(Array.isArray(e.platforms) && e.platforms.length > 0 && e.platforms.every((p) => ALL.includes(p)) && new Set(e.platforms).size === e.platforms.length, `${e.file}: platforms is a non-empty set of linux, macos, windows`);
    assert.ok(e.classification, `${e.file}: classification is missing`);
    assert.ok(['estimated', 'observed'].includes(e.confidence), `${e.file}: confidence is estimated or observed`);
    assert.equal(e.needs, undefined, `${e.file}: needs (linux | host) is not a field`);
  }
}
}
