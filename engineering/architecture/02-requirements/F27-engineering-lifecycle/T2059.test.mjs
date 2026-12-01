// Case architecture/T2059 tests: architecture/F27
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A106-engineering-lifecycle/", import.meta.url));
export const id = 'architecture/T2059';
export const tests = ['architecture/F27'];
export const title = 'the control mapping covers the collector, Hotfix and WIRE across the six stages left to right, each entry a lifecycle control, a mechanism control or a named gap, Hotfix and WIRE marked not PDCA';
export function run() {
  assert.ok(existsSync(DIR + "A106.md"), "architecture/A106 does not exist");
  const m = JSON.parse(readFileSync(DIR + "mapping.json", "utf8"));
  const stages = ["planning", "implementation", "amendment-correction", "final-validation", "act", "entry"];
  assert.deepEqual(m.stages, stages);
  assert.deepEqual(m.routes.map((r) => r.route), ["collector", "hotfix", "wire"]);
  for (const r of m.routes) {
    assert.deepEqual(Object.keys(r.entries), stages, `${r.route}: stages in order`);
    const all = Object.values(r.entries).flat();
    for (const e of all) { assert.ok(e.gap === true || (e.control && ["lifecycle", "mechanism"].includes(e.role)), `${r.route}: an entry is neither a control with a role nor a gap`); }
    assert.ok(all.some((e) => e.role === "lifecycle"), `${r.route}: no lifecycle control`);
    assert.ok(all.some((e) => e.role === "mechanism"), `${r.route}: no mechanism control`);
    assert.ok(r.entries.entry.length > 0, `${r.route}: entry into Promotion not covered`);
  }
  assert.equal(m.routes[0].pdca, true); assert.equal(m.routes[1].pdca, false); assert.equal(m.routes[2].pdca, false);
}
