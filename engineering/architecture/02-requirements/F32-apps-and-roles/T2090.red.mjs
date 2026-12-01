// Case architecture/T2090 tests: architecture/F32
import assert from "node:assert/strict";
import { relations, STATIONS } from "./lib.mjs";
export const id = 'architecture/T2090';
export const tests = ['architecture/F32'];
export const title = 'A112 is subordinate to A105 and states the three AID apps, the stations each plays at and the two hand-offs between them, as a consumer concept with no package dependency';
export function run() {
  const r = relations(assert);
  assert.equal(r.parent, "architecture/A105");
  assert.equal(r.mnemonic, "AID", "Approve, Inspect, Dispatch: the settled mnemonic, not a new reading");
  assert.deepEqual([...r.apps].sort(), ["approver", "dispatcher", "inspector"], "exactly the three AID apps; no Publisher and no Promoter");
  assert.deepEqual(r.stations, STATIONS);
  assert.equal(r["station-level"], "conceptual");
  assert.deepEqual(r.plays, { dispatcher: ["Promoting"], inspector: ["Integrating", "Promoting"], approver: ["Promoting"] }, "Developing and Publishing carry no AID app");
  assert.deepEqual(r.roles, { dispatcher: "raises-promotion", inspector: "signs-verdicts", approver: "approves-sync" });
  assert.deepEqual(r.handoffs, [{ from: "lifecycle:ACT", to: "dispatcher", kind: "trigger" }, { from: "dispatcher", to: "inspector", kind: "raises-for" }, { from: "inspector", to: "approver", kind: "signed-check-consumed" }]);
  assert.equal(r.model, "consumer");
  assert.deepEqual(r.dependencies ?? [], []);
}
