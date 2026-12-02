// Case architecture/T2097 tests: architecture/F32
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { flow, DIR, FLOW_APPS } from "./lib.mjs";
export const id = 'architecture/T2097';
export const tests = ['architecture/F32'];
export const title = 'the actor diagram names the input, the Actor and the output generically (Work, ACTOR, Effect), marks the three Controls as the consumer\'s, labels the two connecting actions action and act (the act is one of the actions, not a step between Controls), the caption GUARDED WORKFLOW · EXPECTED CONTROL SET and Hosting MECHANICS, names no concrete Control and draws no authorization gate, uses Brick only for the act label, and names no platform';
export function run() {
  for (const app of FLOW_APPS) {
    const { ts, rs, s } = flow(assert, app);
    const expected = ["Work", "ACTOR", "CONSUMER'S", "Control", "action", "CONSUMER'S", "Control", "act", "CONSUMER'S", "Control", "GUARDED WORKFLOW · EXPECTED CONTROL SET", "Effect", "MECHANICS", "Hosting"];
    assert.deepEqual(ts.map((x) => x.s).sort(), expected.sort(), `${app}: no other label; no concrete Control is named, so no Control Set is drawn as final`);
    assert.equal(rs.filter((r) => r.fill === "#8d3a2c").length, 0, "no Brick box");
    assert.equal((s.match(/#8d3a2c/g) ?? []).length, 1, "Brick is used once, for the act label, and nowhere else, no gate shape");
    assert.equal(ts.find((x) => x.s === "act").fill, "#8d3a2c", "the act is the Brick label");
    assert.ok(!/<path d="M[\d.]+ [\d.]+ L[\d.]+ [\d.]+ L[\d.]+ [\d.]+ L[\d.]+ [\d.]+ Z"/.test(s), "no gate diamond");
    assert.ok(rs.every((r) => ["#fbf7ee", "#8d3a2c"].includes(r.fill)), "other boxes are Paper-warm");
    assert.ok(!/github|pull request|\bPR\b|workflow_run|check run|token/i.test(ts.map((x) => x.s).join(" ")), `${app}: agnostic of the platform`);
  }
  const gen = readFileSync(DIR + "aid-flow.mjs", "utf8").replace(/^\/\/.*$/gm, "");
  assert.match(gen, /khai-cvi|tokens\.json/); assert.ok(!/#[0-9a-fA-F]{6}\b/.test(gen), "the generator copies no colour");
}
