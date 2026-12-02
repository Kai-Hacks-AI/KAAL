// Case architecture/T1995 tests: architecture/F21
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readRecord } from "../../../../packages/kaal-architecture/lib/records.mjs";
const PATH = fileURLToPath(new URL("../../03-architecture/A102-red-path-placement/A102.md", import.meta.url));
function load() {
  assert.ok(existsSync(PATH), "architecture/A102 does not exist");
  const text = readFileSync(PATH, "utf8");
  const m = /```json placement\r?\n([\s\S]*?)```/.exec(text);
  assert.ok(m, "A102 has no placement block");
  return { text, placement: JSON.parse(m[1]) };
}
export const id = 'architecture/T1995';
export const tests = ['architecture/F21'];
export const title = 'A102 is a well-formed A-record that addresses F21';
export function run() {
  const { text } = load();
  const r = readRecord('engineering/architecture/03-architecture/A102-red-path-placement/A102.md', text);
  assert.deepEqual(r.problems, []);
  assert.equal(r.id, 'architecture/A102');
  assert.ok(r.addresses.includes('architecture/F21'));
}
