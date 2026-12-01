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
export const title = 'RUBICON is the passing of the final gate: it ends developing, enters learning, leaves later changes to later cycles and allows several PLAN and DO PRs but one ACT';
export function run() {
  const { lc } = load();
  const r = lc.rubicon;
  assert.equal(r.name, "Review Until Baseline Incorporates Change Operationally Necessary");
  assert.equal(r.is, "passing gate:final");
  assert.equal(r.ends, "developing"); assert.equal(r.enters, "learning");
  assert.equal(r.actContinuesImplementation, false);
  assert.equal(r.laterChangesBelongToLaterCycles, true);
  assert.equal(r.actsPerCycle, 1); assert.equal(r.planAndDoPrsPerCycle, "several");
}
