// Case engineering/T1962 tests: engineering/F263
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const file = join(repo, 'engineering/placement/drift/files.mjs');
const load = async () => {
  assert.ok(existsSync(file), 'engineering/placement/drift/files.mjs does not exist');
  return import(pathToFileURL(file).href);
};
export const id = 'engineering/T1962';
export const tests = ['engineering/F263'];
export const title = 'the comparison receives readers only: no writer or network import, no mode but audit';
export async function run() {
  assert.ok(existsSync(file), 'engineering/placement/drift/files.mjs does not exist');
  const text = readFileSync(file, 'utf8');
  assert.doesNotMatch(text, /node:(fs|fs\/promises|http|https|net|child_process)['"]/, 'no file, network or process module is imported');
  assert.doesNotMatch(text, /\b(writeFile|appendFile|unlink|rm|fetch|execFile|spawn)\b/, 'no writer or caller');
  assert.doesNotMatch(text, /correcting|pinned['"]\s*\)/, 'no mode other than audit');
  assert.match(text, /audit/, 'it names the audit mode');
}
