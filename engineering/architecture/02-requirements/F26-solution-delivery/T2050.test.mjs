// Case architecture/T2050 tests: architecture/F26
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A105-solution-delivery/", import.meta.url));
function load() {
  const p = DIR + "A105.md";
  assert.ok(existsSync(p), "architecture/A105 does not exist");
  const text = readFileSync(p, "utf8");
  const m = /```json principle\r?\n([\s\S]*?)```/.exec(text);
  assert.ok(m, "A105 has no principle block");
  return { text, principle: JSON.parse(m[1]) };
}
export const id = 'architecture/T2050';
export const tests = ['architecture/F26'];
export const title = 'A105 is a well-formed Architecture record that addresses F26 and is owned by Architecture';
export function run() {
  const { text, principle } = load();
  assert.match(text, /^---\r?\n[\s\S]*?\bid: architecture\/A105\b[\s\S]*?---/);
  assert.match(text, /addresses:\s*\[[^\]]*architecture\/F26/);
  assert.equal(principle.owner, "architecture");
}
