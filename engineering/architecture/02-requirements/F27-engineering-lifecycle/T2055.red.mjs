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
export const title = 'two domains, Developing with plan, do, check and Learning with act, and two validation gates between plan and do and between check and act';
export function run() {
  const { lc } = load();
  assert.deepEqual(lc.domains.map((d) => [d.name, d.phases]), [["developing", ["plan", "do", "check"]], ["learning", ["act"]]]);
  assert.deepEqual(lc.gates.map((g) => [g.id, g.between]), [["gate1", ["plan", "do"]], ["gate2", ["check", "act"]]]);
}
