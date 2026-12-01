// Case architecture/T2098 tests: architecture/F32
import assert from "node:assert/strict";
import { relations } from "./lib.mjs";
export const id = 'architecture/T2098';
export const tests = ['architecture/F32'];
export const title = 'A230 states AID as three reusable actor strategies alongside the Control strategies (Controls provides both families), the minimal common actor contract (explicit authorization, UNKNOWN never authorizes, deterministic, idempotent, acts through Hosting), the consumer owning policy, composition and workflow, no all-must-pass invariant, one Change per strategy sequenced by demand, and an actor-neutral Hosting with no substantial Foundation addition';
export function run() {
  const r = relations(assert), k = r.contract;
  assert.equal(r.separation, "controls-judge-apps-act");
  assert.deepEqual(k["consumer-supplies"], ["context", "controls", "workflow"]);
  assert.equal(k["actor-acts-through"], "hosting");
  assert.equal(k.unknown, "never-authorizes");
  assert.equal(k.deterministic, "same-inputs-evidence-strategy-give-same-decision-and-intended-act");
  assert.equal(k.retries, "must-not-duplicate-effects");
  assert.equal(k.authorization, "explicit", "the actor needs explicit authorization");
  assert.ok(!("required-controls" in k), "all-must-pass is not an invariant of AID");
  assert.deepEqual(r.composition, { owner: "consumer", "building-blocks": "provided-by-controls", "default-all-must-pass": "a-building-block-not-an-invariant-of-aid", language: "not-introduced", richer: "open-question" }, "composition is the consumer's, with building blocks from Controls, and no language without a demonstrated consumer need");
  assert.deepEqual(r.family, { "control-strategies": ["ratchet", "drift", "merge-route", "trusted-steps"], "actor-strategies": ["approve", "inspect", "dispatch"], "provided-by": "controls", "control-strategies-do": "judge", "actor-strategies-do": "act", exhaustive: false, "concrete-apps": "realizations" }, "two families from Controls: Control strategies judge, actor strategies act; not an exhaustive actor model; concrete apps are realizations");
  assert.deepEqual(r["consumer-owns"], ["authorization-policy", "composition", "workflow"]);
  assert.equal(r["consumer-selects"], "building-blocks-provided-by-controls");
  assert.deepEqual(r["actor-strategies"].map((a) => [a.strategy, a.demand]), [["approve", "partly-used"], ["inspect", "no-confirmed-demand"], ["dispatch", "used"]], "demand is stated per app");
  assert.equal(r.changes, "one-per-app-independently-reviewable");
  assert.equal(r.sequence, "by-consumer-demand", "not by mnemonic order");
  assert.equal(r.speculative, "none-for-symmetry");
  assert.deepEqual(r.boundaries, { hosting: "actor-neutral-library-for-platform-mechanics", "hosting-knows-aid-app-names": false, "hosting-owns-strategies": false, "consumer-wiring": "consumers", foundation: "no-substantial-addition-expected" });
  for (const k2 of ["strategies", "flows"]) assert.ok(!(k2 in r), `${k2}: per-app strategies and diagrams live in their own Changes`);
  assert.equal(JSON.stringify(r).match(/github|pull-request|check-run/i), null, "the record names no platform object");
}
