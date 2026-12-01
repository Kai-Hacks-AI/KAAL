// Case architecture/T2097 tests: architecture/F32
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { flow, relations, cap, DIR, FLOW_APPS } from "./lib.mjs";
export const id = 'architecture/T2097';
export const tests = ['architecture/F32'];
export const title = 'each strategy diagram names the input, the actor and its act as the record does, marks the frame WIRED BY THE CONSUMER, the Controls, the actor ACTS and Hosting MECHANICS, draws no sequence of controls, uses Brick only for the ALLOW and the No act box, and names no platform';
export function run() {
  const rec = Object.fromEntries(relations(assert).strategies.map((f) => [f.app, f]));
  for (const app of FLOW_APPS) {
    const { ts, rs, s, diamond } = flow(assert, app), f = rec[app];
    const expected = [cap(f.app), f.input, cap(f.act), "ACTS", "ALLOW", "WIRED BY THE CONSUMER", "CONTROLS", "Judge", "REFUSE · UNKNOWN", "No act", "MECHANICS", "Hosting"];
    assert.deepEqual(ts.map((x) => x.s).sort(), expected.sort(), `${app}: no other label; no control is named, so no sequence is drawn as universal`);
    assert.equal(diamond.fill, "#8d3a2c", "ALLOW is Brick");
    assert.equal(rs.filter((r) => r.fill === "#8d3a2c").length, 1, "No act is the one Brick box");
    assert.equal((s.match(/#8d3a2c/g) ?? []).length, 2, "and the only other Brick shape is the diamond");
    assert.ok(rs.every((r) => ["#fbf7ee", "#8d3a2c"].includes(r.fill)), "other boxes are Paper-warm");
    assert.ok(!/github|pull request|\bPR\b|workflow_run|check run|token/i.test(ts.map((x) => x.s).join(" ")), `${app}: agnostic of the platform`);
  }
  const gen = readFileSync(DIR + "aid-flow.mjs", "utf8").replace(/^\/\/.*$/gm, "");
  assert.match(gen, /khai-cvi|tokens\.json/); assert.ok(!/#[0-9a-fA-F]{6}\b/.test(gen), "the generator copies no colour");
}
