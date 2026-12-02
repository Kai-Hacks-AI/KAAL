// Case engineering/T2030 tests: engineering/F272
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const FILE = 'packages/kaal-engineering/skills/kaal-engineering/scripts/check-layout.mjs';
export const id = 'engineering/T2030';
export const tests = ['engineering/F272'];
export const title = '${FILE} runs no git of its own: its platform access goes through Hosting';
const DIRECT = /\b(?:spawnSync|spawn|execSync|execFileSync|execFile|exec)\(\s*[`"']git[`"' ]/;
export async function run() {
  const text = readFileSync(join(repo, FILE), 'utf8');
  assert.ok(!DIRECT.test(text), `${FILE} still runs git directly, outside Hosting`);
}
