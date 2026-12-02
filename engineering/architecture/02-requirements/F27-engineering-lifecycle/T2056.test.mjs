// Case architecture/T2056 tests: architecture/F27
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
export const id = 'architecture/T2056';
export const tests = ['architecture/F27'];
export const title = 'three feedback loops (refine, correct, amend) with their ends; verification is check, validation is the two gates';
export function run() {
  const { lc } = load();
  const fb = Object.fromEntries(lc.feedback.map((f) => [f.name, [f.from, f.to]]));
  assert.deepEqual(fb, { refine: ["gate1", "plan"], correct: ["check", "do"], amend: ["gate2", "plan"] });
  assert.deepEqual(lc.verification, ["check"]);
  assert.deepEqual(lc.validation, ["gate1", "gate2"]);
}
