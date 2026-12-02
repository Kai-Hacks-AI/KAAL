// Case engineering/T2143 tests: engineering/D6
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
export const id = 'engineering/T2143';
export const tests = ['engineering/D6'];
export const title = 'every flag name in flags.json carries the capability of its control';
// The naming half of engineering/D6 only: whether release/CTL7 may be `on` is the Owner's decision and is not judged here.
export async function run() {
  const { flags } = JSON.parse(readFileSync(join(repo, 'engineering/14-operations/controls/flags.json'), 'utf8'));
  const wrong = flags.filter((e) => !new RegExp(`^KAAL_${e.control.split('/')[0].toUpperCase()}_[A-Z][A-Z0-9_]*$`).test(e.name)).map((e) => `${e.control}@${e.place}: ${e.name}`);
  assert.deepEqual(wrong, [], 'a flag name lacks the capability of its control');
}
