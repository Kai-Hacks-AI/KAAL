// Case architecture/T2098 tests: architecture/F32
import assert from "node:assert/strict";
import { relations } from "./lib.mjs";
export const id = 'architecture/T2098';
export const tests = ['architecture/F32'];
export const title = 'A230 states AID as the Actor family of three reusable strategies beside the Judge family (Controls provides both), the minimal common actor contract (explicit authorization, UNKNOWN never authorizes, non-duplication of effects, acts through Hosting; determinism required of deterministic Program realizations and not of every Human or Agent performer), Controls owning the reusable Actor workflow and expected Control Set, the consumer supplying concrete Controls, policy, configuration and wiring and owning its broader delivery flow, no all-must-pass invariant, one Change per strategy sequenced by demand, and an actor-neutral Hosting with no substantial Foundation addition';
export function run() {
  const r = relations(assert), k = r.contract;
  assert.equal(r.separation, "controls-judge-and-actor-strategies");
  assert.deepEqual(r["actor-workflow"], { owner: "controls", "expected-control-set": "controls", "concrete-controls": "supplied-by-consumer", "consumer-owns": "broader-delivery-flow" });
  assert.deepEqual(k["consumer-supplies"], ["context", "controls", "policy", "configuration", "wiring"]);
  assert.equal(k["actor-acts-through"], "hosting");
  assert.equal(k.unknown, "never-authorizes");
  assert.deepEqual(k.deterministic, { "required-of": "deterministic-program-realizations", "not-required-of": "human-and-agent-performers", property: "same-inputs-evidence-strategy-give-same-decision-and-intended-act" });
  assert.equal(k.retries, "must-not-duplicate-effects");
  assert.equal(k.authorization, "explicit", "the actor needs explicit authorization");
  assert.ok(!("required-controls" in k), "all-must-pass is not an invariant of AID");
  assert.deepEqual(r.composition, { owner: "consumer", "building-blocks": "provided-by-controls", "default-all-must-pass": "a-building-block-not-an-invariant-of-aid", language: "not-introduced", richer: "open-question" }, "composition is the consumer's, with building blocks from Controls, and no language without a demonstrated consumer need");
  assert.deepEqual(r.family, { judge: ["ratchet", "drift", "routing", "assignment"], actor: ["approve", "inspect", "dispatch"], "provided-by": "controls", exhaustive: false, "concrete-apps": "realizations" }, "two families from Controls, Judge and Act; the Actor family is not an exhaustive actor model; concrete apps are realizations");
  assert.deepEqual(r["consumer-owns"], ["authorization-policy", "configuration", "wiring", "delivery-flow"]);
  assert.equal(r["consumer-selects"], "building-blocks-provided-by-controls");
  assert.deepEqual(r["actor-strategies"].map((a) => [a.strategy, a.demand]), [["approve", "partly-used"], ["inspect", "no-confirmed-demand"], ["dispatch", "used"]], "demand is stated per app");
  assert.equal(r.changes, "one-per-app-independently-reviewable");
  assert.equal(r.sequence, "by-consumer-demand", "not by mnemonic order");
  assert.equal(r.speculative, "none-for-symmetry");
  assert.deepEqual(r.boundaries, { hosting: "actor-neutral-library-for-platform-mechanics", "hosting-knows-aid-app-names": false, "hosting-owns-strategies": false, "consumer-wiring": "consumers", foundation: "no-substantial-addition-expected" });
  for (const k2 of ["strategies", "flows"]) assert.ok(!(k2 in r), `${k2}: per-app strategies and diagrams live in their own Changes`);
  assert.equal(JSON.stringify(r).match(/github|pull-request|check-run/i), null, "the record names no platform object");
}
