// Case architecture/T2098 tests: architecture/F32
import assert from "node:assert/strict";
import { relations } from "./lib.mjs";
export const id = 'architecture/T2098';
export const tests = ['architecture/F32'];
export const title = 'A230 states each AID strategy on its own (purpose, act, conditions, decision and refusal with UNKNOWN never authorizing the act, invariants, boundaries), separates strategy, actor and realization, and keeps KAAL series as illustrative realizations, not universal sequences';
export function run() {
  const r = relations(assert);
  assert.equal(r.separation, "controls-judge-apps-act");
  assert.deepEqual(Object.keys(r.definitions), ["strategy", "actor", "realization"], "strategy, actor and realization are told apart");
  assert.deepEqual(r.strategies.map((s) => s.strategy), ["approve", "inspect", "dispatch"], "three strategies in mnemonic order");
  assert.deepEqual(r.review, { "mandatory-control-categories": "not-decided", "one-at-a-time": ["approve", "inspect", "dispatch"] }, "no mandatory control category is decided here");
  for (const s of r.strategies) {
    assert.equal(s["app-is-control"], false, `${s.strategy}: the actor is not a control`);
    assert.equal(s.deterministic, true); assert.equal(s["hidden-reasoning"], false, `${s.strategy}: no hidden human or AI reasoning`);
    assert.equal(s.act, s.strategy); assert.equal(s["form-of"], "work");
    for (const k of ["purpose", "conditions", "invariants"]) assert.ok(s[k] && s[k].length > 0, `${s.strategy}: ${k} is stated`);
    assert.deepEqual(s.decision, { allow: "controls-give-go", refuse: "no-act-and-name-the-cause", unknown: "no-act" }, `${s.strategy}: UNKNOWN never authorizes the act`);
    assert.deepEqual(s.boundaries, { judges: "controls", acts: "actor", mechanics: "hosting", supplies: "consumer" }, `${s.strategy}: responsibility boundaries`);
    assert.ok(s.realizations.every((x) => x.status === "illustrative" && x.universal === false), `${s.strategy}: a realization is illustrative, never universal`);
    assert.ok(!("controls" in s) && !("series" in s), `${s.strategy}: the strategy itself fixes no series of controls`);
  }
  assert.ok(r.apps.every((a) => `${r.strategies.find((s) => s.app === a.app).act}-work` === a.acts[0]), "each strategy's act is its app's act");
  assert.equal(JSON.stringify(r).match(/github|pull-request|check-run/i), null, "the record names no platform object");
}
