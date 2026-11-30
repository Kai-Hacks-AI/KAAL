// Case engineering/T1925 tests: engineering/F256
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'engineering/T1925';
export const tests = ['engineering/F256'];
export const title = 'the sync-review reviewer is a whole record of consumer configuration';
export async function run() {
  const file = join(repo, 'engineering/14-operations/controls/sync-review.json');
  assert.ok(existsSync(file), 'engineering/14-operations/controls/sync-review.json is absent');
  const rec = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(rec.schema, 'kaal-engineering/sync-review@1');
  assert.ok(typeof rec.reviewer === 'string' && rec.reviewer.length > 0, 'reviewer is empty');
}
