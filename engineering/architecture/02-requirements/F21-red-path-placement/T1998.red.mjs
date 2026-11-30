// Case architecture/T1998 tests: architecture/F21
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
export const id = 'architecture/T1998';
export const tests = ['architecture/F21'];
export const title = 'A102 names masterplan 11a decision 2 as superseded and puts the judgment in Controls and the composition in Engineering';
export function run() {
  const { placement } = load();
  assert.equal(placement.supersedes?.item, '11a.2');
  assert.equal(placement.supersedes?.now?.judgment, 'controls');
  assert.equal(placement.supersedes?.now?.composition, 'engineering');
}
