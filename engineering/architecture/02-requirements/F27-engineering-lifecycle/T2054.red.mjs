// Case architecture/T2054 tests: architecture/F27
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A106-engineering-lifecycle/", import.meta.url));
function load() {
  const p = DIR + "A106.md";
  assert.ok(existsSync(p), "architecture/A106 does not exist");
  const text = readFileSync(p, "utf8");
  const m = /```json lifecycle\r?\n([\s\S]*?)```/.exec(text);
  assert.ok(m, "A106 has no lifecycle block");
  return { text, lc: JSON.parse(m[1]) };
}
export const id = 'architecture/T2054';
export const tests = ['architecture/F27'];
export const title = 'A106 is a well-formed Architecture record that addresses F27, is owned by Architecture and is subordinate to A105 and aligned with RIGID';
export function run() {
  const { text, lc } = load();
  assert.match(text, /^---\r?\n[\s\S]*?\bid: architecture\/A106\b[\s\S]*?---/);
  assert.match(text, /addresses:\s*\[[^\]]*architecture\/F27/);
  assert.equal(lc.owner, "architecture");
  assert.equal(lc.subordinateTo, "architecture/A105");
  assert.ok(lc.alignsWith.includes("architecture/I9"));
}
