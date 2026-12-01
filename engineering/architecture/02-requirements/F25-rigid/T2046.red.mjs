// Case architecture/T2046 tests: architecture/F25
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const PATH = fileURLToPath(new URL("../../03-architecture/A104-rigid/A104.md", import.meta.url));
function load() {
  assert.ok(existsSync(PATH), "architecture/A104 does not exist");
  const text = readFileSync(PATH, "utf8");
  const m = /```json rigid\r?\n([\s\S]*?)```/.exec(text);
  assert.ok(m, "A104 has no rigid block");
  return { text, rigid: JSON.parse(m[1]) };
}
export const id = 'architecture/T2046';
export const tests = ['architecture/F25'];
export const title = 'A104 is a well-formed Architecture record that addresses F25 and is owned by Architecture';
export function run() {
  const { text, rigid } = load();
  assert.match(text, /^---\r?\n[\s\S]*?\bid: architecture\/A104\b[\s\S]*?---/);
  assert.match(text, /addresses:\s*\[[^\]]*architecture\/F25/);
  assert.equal(rigid.owner, 'architecture');
}
