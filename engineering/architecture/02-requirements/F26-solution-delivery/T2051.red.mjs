// Case architecture/T2051 tests: architecture/F26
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
export const id = 'architecture/T2051';
export const tests = ['architecture/F26'];
export const title = 'the principle states solution as what is moved, delivery as what is moving, develops, enables and recursive';
export function run() {
  const { principle: p } = load();
  assert.equal(p.solution.is, "moved");
  assert.equal(p.delivery.is, "moving");
  assert.equal(p.delivery.develops, "solution");
  assert.equal(p.solution.enables, "delivery");
  assert.equal(p.recursive, true);
}
