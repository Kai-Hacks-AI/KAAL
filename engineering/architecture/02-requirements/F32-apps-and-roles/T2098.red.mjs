// Case architecture/T2098 tests: architecture/F32
import assert from "node:assert/strict";
import { relations } from "./lib.mjs";
export const id = 'architecture/T2098';
export const tests = ['architecture/F32'];
export const title = 'A230 states the minimal common AID contract (consumer supplies context, Controls and workflow; the actor acts through Hosting; UNKNOWN never authorizes; deterministic and idempotent; all required Controls must pass; no composition language), splits the three apps into independent Changes sequenced by demand, and keeps Hosting actor-neutral with no substantial Foundation addition';
export function run() {
  const r = relations(assert), k = r.contract;
  assert.equal(r.separation, "controls-judge-apps-act");
  assert.deepEqual(k["consumer-supplies"], ["context", "controls", "workflow"]);
  assert.equal(k["actor-acts-through"], "hosting");
  assert.equal(k.unknown, "never-authorizes");
  assert.equal(k.deterministic, "same-inputs-evidence-strategy-give-same-decision-and-intended-act");
  assert.equal(k.retries, "must-not-duplicate-effects");
  assert.equal(k["required-controls"], "all-must-pass");
  assert.deepEqual(k.composition, { "and-or": "not-introduced", branching: "not-introduced", "workflow-language": "not-introduced", richer: "open-question" }, "no composition language without a demonstrated consumer need");
  assert.deepEqual(r.apps.map((a) => [a.app, a.demand]), [["approver", "partly-used"], ["inspector", "no-confirmed-demand"], ["dispatcher", "used"]], "demand is stated per app");
  assert.equal(r.changes, "one-per-app-independently-reviewable");
  assert.equal(r.sequence, "by-consumer-demand", "not by mnemonic order");
  assert.equal(r.speculative, "none-for-symmetry");
  assert.deepEqual(r.boundaries, { hosting: "actor-neutral-library-for-platform-mechanics", "hosting-knows-aid-app-names": false, "hosting-owns-strategies": false, "consumer-wiring": "consumers", foundation: "no-substantial-addition-expected" });
  for (const k2 of ["strategies", "flows"]) assert.ok(!(k2 in r), `${k2}: per-app strategies and diagrams live in their own Changes`);
  assert.equal(JSON.stringify(r).match(/github|pull-request|check-run/i), null, "the record names no platform object");
}
