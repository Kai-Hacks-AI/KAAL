// Case architecture/T2097 tests: architecture/F32
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { flow, DIR, FLOW_APPS } from "./lib.mjs";
export const id = 'architecture/T2097';
export const tests = ['architecture/F32'];
export const title = 'the actor diagram names the input, the Actor, its Act and the output generically (Work, ACTOR, Act, Effect), marks the Controls as the consumer\'s, the Act as the Actor\'s, the connecting actions, the caption GUARDED WORKFLOW · EXPECTED CONTROL SET and Hosting MECHANICS, names no concrete Control and draws no authorization gate, uses Brick only for the Act, and names no platform';
export function run() {
  for (const app of FLOW_APPS) {
    const { ts, rs, s } = flow(assert, app);
    const expected = ["Work", "ACTOR", "CONSUMER'S", "Control", "action", "ACTOR'S", "Act", "action", "CONSUMER'S", "Control", "GUARDED WORKFLOW · EXPECTED CONTROL SET", "Effect", "MECHANICS", "Hosting"];
    assert.deepEqual(ts.map((x) => x.s).sort(), expected.sort(), `${app}: no other label; no concrete Control is named, so no Control Set is drawn as final`);
    assert.equal(rs.filter((r) => r.fill === "#8d3a2c").length, 1, "the Act is the one Brick box");
    assert.equal((s.match(/#8d3a2c/g) ?? []).length, 1, "and Brick is used nowhere else, no gate shape");
    assert.ok(!/<path d="M[\d.]+ [\d.]+ L[\d.]+ [\d.]+ L[\d.]+ [\d.]+ L[\d.]+ [\d.]+ Z"/.test(s), "no gate diamond");
    assert.ok(rs.every((r) => ["#fbf7ee", "#8d3a2c"].includes(r.fill)), "other boxes are Paper-warm");
    assert.ok(!/github|pull request|\bPR\b|workflow_run|check run|token/i.test(ts.map((x) => x.s).join(" ")), `${app}: agnostic of the platform`);
  }
  const gen = readFileSync(DIR + "aid-flow.mjs", "utf8").replace(/^\/\/.*$/gm, "");
  assert.match(gen, /khai-cvi|tokens\.json/); assert.ok(!/#[0-9a-fA-F]{6}\b/.test(gen), "the generator copies no colour");
}
