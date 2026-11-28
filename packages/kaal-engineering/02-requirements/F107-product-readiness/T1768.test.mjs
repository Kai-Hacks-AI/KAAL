// Case engineering/T1768 tests: engineering/F107
import assert from 'node:assert/strict';
import { read } from './fixture.mjs';
export const id = 'engineering/T1768';
export const tests = ['engineering/F107'];
export const title = 'the standard names the chapters of a product README and AGENTS.md, and names no product';
export async function run() {
  const text = read('engineering/acceptance/readiness/standard.json');
  assert.ok(text !== null, 'engineering/acceptance/readiness/standard.json is absent');
  const std = JSON.parse(text);
  for (const kind of ['readme', 'agents']) {
    assert.ok(Array.isArray(std[kind]) && std[kind].length >= 4, `${kind} does not name its chapters`);
    assert.deepEqual(std[kind], [...new Set(std[kind])], `${kind} names a chapter twice`);
  }
  assert.ok(std.readme.includes('What it can do'), 'the README standard does not ask what the product can do');
  assert.ok(std.agents.includes('Discover'), 'the AGENTS.md standard does not ask for discovery');
  assert.ok(!/kaal-/.test(text), 'the standard names a product');
}
