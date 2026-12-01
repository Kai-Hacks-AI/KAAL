// Case architecture/T2098 tests: architecture/F32
import assert from "node:assert/strict";
import { relations } from "./lib.mjs";
export const id = 'architecture/T2098';
export const tests = ['architecture/F32'];
export const title = 'A230 states that each app comes with a workflow expectation, a series of controls that must hold for its act and that is agnostic of the platform, that the app is not a control, and that the series per app is the one the app needs, starting with a fact and ending with a gate';
export function run() {
  const r = relations(assert);
  assert.equal(r.headline, "each-app-comes-with-a-workflow-expectation-agnostic-of-the-platform");
  assert.equal(r.separation, "controls-judge-apps-act", "an app is not a control; a control allows the app to decide to act");
  assert.deepEqual(r.flows.map((f) => f.app), ["approver", "inspector", "dispatcher"]);
  assert.deepEqual(r["control-types"], { "in-path": ["detective", "preventive"], "off-path": ["directive", "corrective"] });
  for (const f of r.flows) {
    assert.equal(f["app-is-control"], false);
    assert.equal(f["form-of"], "work", `${f.app}: the input is a form of work`);
    assert.ok(f.controls.length >= 2 && f.controls.every((c) => r["control-types"]["in-path"].includes(c.type)), `${f.app}: a series of in-path controls`);
    assert.equal(f.controls[0].type, "detective", `${f.app}: it starts with a fact to establish`);
    assert.equal(f.controls[f.controls.length - 1].type, "preventive", `${f.app}: it ends with a gate`);
    assert.equal(f.gate, "allow");
    assert.equal(`${f.act}-work`, r.apps.find((a) => a.app === f.app).acts[0], `${f.app}: the flow's act is the app's act`);
  }
  assert.ok(new Set(r.flows.map((f) => f.controls.map((c) => c.type).join())).size >= 2, "the series differs between apps: it is what each app needs, not a fixed pair");
  assert.equal(JSON.stringify(r).match(/github|pull-request|check-run/i), null, "the record names no platform object");
}
