// Case architecture/T2090 tests: architecture/F32
import assert from "node:assert/strict";
import { relations } from "./lib.mjs";
export const id = 'architecture/T2090';
export const tests = ['architecture/F32'];
export const title = 'A230 is subordinate to A105 and defines each AID app as a job (kind of authority and act) that it performs only when its controls give the go, with no reference to where KAAL uses it';
export function run() {
  const r = relations(assert);
  assert.equal(r.parent, "architecture/A105");
  assert.equal(r.mnemonic, "AID", "Approve, Inspect, Dispatch: the settled mnemonic, not a new reading");
  assert.deepEqual(r["actor-strategies"].map((a) => a.strategy), ["approve", "inspect", "dispatch"], "exactly the three AID actor strategies in mnemonic order; no Publisher and no Promoter");
  const by = Object.fromEntries(r["actor-strategies"].map((a) => [a.strategy, a]));
  assert.deepEqual([by.approve.authority, by.inspect.authority, by.dispatch.authority], ["consent", "attestation", "initiation"]);
  assert.deepEqual([by.approve.act, by.inspect.act, by.dispatch.act], ["approves-work", "inspects-work", "dispatches-work"]);
  assert.equal(r["wired-by"], "consumer", "the app is clean on its own; a consumer wires it up");
  assert.equal(r["uses-mechanics-through"], "hosting", "an app uses mechanics only through Hosting");
  assert.deepEqual(r.strategy, { per: "scope", scope: "check" }, "a strategy based on its scope, the check");
  assert.deepEqual(r.contexts, { per: "app", count: "many", workflow: "one-reusable-per-actor" }, "one app serves many contexts around its one reusable workflow");
  assert.equal(r.expects, "controls-wired-to-execute-strategy");
  assert.equal(r.principle, "no-act-belongs-to-two-apps");
  assert.equal(r["acts-only-when"], "controls-give-go", "an app acts only when the controls that govern its job give the go");
  assert.ok(r["actor-strategies"].every((a) => a["authorised-by"] === "controls"), "every app is authorised by controls");
  assert.equal(new Set(r["actor-strategies"].map((a) => a.authority)).size, 3, "no two apps share an authority");
  for (const k of ["stations", "plays", "handoffs"]) assert.ok(!(k in r), `${k}: where KAAL uses an app is an example mapping, not the definition`);
  assert.equal(r.model, "consumer"); assert.deepEqual(r.dependencies ?? [], []);
}
