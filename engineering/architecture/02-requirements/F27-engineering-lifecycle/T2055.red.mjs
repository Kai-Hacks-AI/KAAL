// Case architecture/T2055 tests: architecture/F27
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
export const id = 'architecture/T2055';
export const tests = ['architecture/F27'];
export const title = 'the lifecycle has two domains, two validation gates, verification only in check, and exactly the three feedback loops refine, correct and amend';
export function run() {
  const { lc } = load();
  assert.deepEqual(lc.domains, { developing: ["plan", "do", "check"], learning: ["act"] });
  assert.deepEqual(lc.gates.map((g) => [g.id, g.between]), [["plan", ["plan", "do"]], ["final", ["check", "act"]]]);
  assert.equal(lc.verification, "check");
  assert.equal(lc.validation, "gates");
  assert.deepEqual(lc.feedback.map((f) => [f.name, f.from, f.to]), [["refine", "gate:plan", "plan"], ["correct", "check", "do"], ["amend", "gate:final", "plan"]]);
}
