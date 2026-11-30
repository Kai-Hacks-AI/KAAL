// Case engineering/T1923 tests: engineering/F255
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const RECORD = join(repo, 'engineering/placement/os-need.json');
export const id = 'engineering/T1923';
export const tests = ['engineering/F255'];
export const title = 'every Hosting test file has one declared operating system need, and the record names no absent file';
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
export async function run() {
  assert.ok(existsSync(RECORD), 'engineering/placement/os-need.json is absent');
  const record = JSON.parse(readFileSync(RECORD, 'utf8'));
  assert.equal(record.schema, 'kaal-engineering/os-need@1');
  const files = walk(join(repo, 'packages/kaal-hosting/04-test')).filter((f) => /\.test\.[mc]?[jt]s$/.test(f)).map((f) => relative(repo, f).split('\\').join('/')).sort();
  const listed = record.entries.map((e) => e.file);
  assert.deepEqual([...listed].sort(), files, 'the record and the Hosting test files differ');
  assert.equal(new Set(listed).size, listed.length, 'a file is listed twice');
  for (const e of record.entries) { assert.ok(['linux', 'host'].includes(e.needs), `${e.file}: needs is linux or host`); assert.ok(e.basis, `${e.file}: basis is missing`); }
}
