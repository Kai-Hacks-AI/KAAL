// Case engineering/T1922 tests: engineering/F254
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const RECORD = join(repo, 'engineering/placement/census/workflow-names.json');
const BASE = join(repo, 'engineering/release-management/04-controls/CTL36-verify-workflow-names/baseline.json');
export const id = 'engineering/T1922';
export const tests = ['engineering/F254'];
export const title = 'the workflow-name census lists every workflow as the files say, and its findings equal the CTL36 baseline';
const nameOf = (text) => { const m = /^name:[ \t]*(.*?)[ \t]*$/m.exec(text); return m ? m[1].replace(/^(['"])(.*)\1$/, '$2') : null; };
export async function run() {
  assert.ok(existsSync(RECORD), 'engineering/placement/census/workflow-names.json is absent');
  const record = JSON.parse(readFileSync(RECORD, 'utf8'));
  assert.equal(record.schema, 'kaal-engineering/census-workflow-names@1');
  const dir = join(repo, '.github/workflows');
  const files = readdirSync(dir).filter((f) => f.endsWith('.yml')).sort();
  const names = files.map((f) => nameOf(readFileSync(join(dir, f), 'utf8')));
  const finding = (n, i) => (n === null ? 'missing-name' : n === 'KAAL' ? 'generic-name' : names.indexOf(n) !== i ? 'duplicate-name' : null);
  const live = files.map((f, i) => ({ file: `.github/workflows/${f}`, name: names[i], finding: finding(names[i], i) }));
  assert.deepEqual(record.entries, live, 'the census differs from the workflow files');
  const found = live.filter((e) => e.finding).map((e) => `${e.file}:${e.finding}`).sort();
  assert.deepEqual(found, JSON.parse(readFileSync(BASE, 'utf8')), 'the census findings differ from the CTL36 baseline');
}
