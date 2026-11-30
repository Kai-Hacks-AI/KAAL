// Case engineering/T1957 tests: engineering/F260
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const lane = join(repo, 'engineering/placement/lane');
const load = async (f) => {
  assert.ok(existsSync(join(lane, f)), `engineering/placement/lane/${f} does not exist`);
  return import(pathToFileURL(join(lane, f)).href);
};
export const id = 'engineering/T1957';
export const tests = ['engineering/F260'];
export const title = 'a promotion whose head lists any planned id is blocked with planned-red-on-promotion, and one that only shrinks passes';
export async function run() {
  const { guardPromotion } = await load('previous.mjs');
  const blocked = guardPromotion({ planned: ['p1'] });
  assert.equal(blocked.blocked, true);
  assert.equal(blocked.reason, 'planned-red-on-promotion');
  const ok = guardPromotion({ planned: [] });
  assert.equal(ok.blocked, false, 'a promotion with no planned id is not blocked by this rule');
  assert.equal(guardPromotion({}).blocked, true, 'an unreadable planned list blocks');
}
