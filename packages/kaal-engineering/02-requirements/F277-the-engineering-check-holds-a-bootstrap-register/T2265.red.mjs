// Case engineering/T2265 tests: engineering/F277
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const pkg = new URL('../../', import.meta.url).pathname;
const REGISTER = `${pkg}test/bootstrap-register.json`;
const ALLOWED = ['engineering/T2245', 'engineering/T2246', 'engineering/T2247', 'engineering/T2232', 'engineering/T2233', 'engineering/T2234', 'engineering/T1888'];
export const id = 'engineering/T2265';
export const tests = ['engineering/F277'];
export const title = 'the bootstrap register exists and names only the closed list of Cases';
export async function run() {
  assert.ok(existsSync(REGISTER), 'test/bootstrap-register.json does not exist');
  const json = JSON.parse(readFileSync(REGISTER, 'utf8'));
  assert.equal(json.schema, 'kaal-engineering/bootstrap-register@1');
  assert.ok(Array.isArray(json.entries) && json.entries.every((e) => ALLOWED.includes(e)), 'the register names nothing outside the closed list');
  assert.equal(new Set(json.entries).size, json.entries.length, 'each entry once');
}
