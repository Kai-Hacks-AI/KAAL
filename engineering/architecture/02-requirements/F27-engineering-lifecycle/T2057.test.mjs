// Case architecture/T2057 tests: architecture/F27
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
export const id = 'architecture/T2057';
export const tests = ['architecture/F27'];
export const title = 'RUBICON is the point of no return at the second gate: before it refine, correct and amend are open, after it none; many PLAN and DO PRs, one ACT; later changes belong to later cycles';
export function run() {
  const { lc } = load();
  const r = lc.rubicon;
  assert.equal(r.acronym, "Review Until Baseline Incorporates Change Operationally Necessary");
  assert.equal(r.at, "gate2"); assert.equal(r.pointOfNoReturn, true);
  assert.deepEqual(r.before.open, ["refine", "correct", "amend"]); assert.deepEqual(r.after.open, []);
  assert.equal(r.act.perCycle, 1); assert.equal(r.plan.perCycle, "many"); assert.equal(r.do.perCycle, "many");
  assert.equal(r.laterChanges, "later cycles");
  assert.equal(r.appliesRigid, true);
}
