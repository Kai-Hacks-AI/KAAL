// Case architecture/T2097 tests: architecture/F32
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { flow, relations, cap, DIR, FLOW_APPS } from "./lib.mjs";
export const id = 'architecture/T2097';
export const tests = ['architecture/F32'];
export const title = 'each flow diagram names its controls by type and fact as the record does, marks the frame WORKFLOW EXPECTATION and the app ACTS, draws the ALLOW as the only Brick shape, and names no platform';
export function run() {
  const rec = Object.fromEntries(relations(assert).flows.map((f) => [f.app, f]));
  for (const app of FLOW_APPS) {
    const { ts, rs, diamond, box } = flow(assert, app), f = rec[app];
    const expected = [cap(f.app), f.input, cap(f.act), "ACTS", "ALLOW", "WORKFLOW EXPECTATION", ...f.controls.flatMap((c) => [c.type.toUpperCase(), c.fact])];
    assert.deepEqual(ts.map((x) => x.s).sort(), expected.sort(), `${app}: no other label`);
    for (const c of f.controls) { const b = box(c.fact); const t = ts.find((x) => x.s === c.fact); const ty = ts.filter((x) => x.s === c.type.toUpperCase()).find((x) => Math.abs(x.x - t.x) <= 0.5); assert.ok(ty && ty.y < t.y && ty.y > b.y, `${app}: ${c.fact} is a ${c.type} control`); }
    assert.equal(diamond.fill, "#8d3a2c", "ALLOW is Brick"); assert.equal((flow(assert, app).s.match(/#8d3a2c/g) ?? []).length, 1, "and the only Brick shape");
    assert.ok(rs.every((r) => ["#fbf7ee"].includes(r.fill)), "boxes are Paper-warm");
    assert.ok(!/github|pull request|\bPR\b|workflow_run|check run|token/i.test(ts.map((x) => x.s).join(" ")), `${app}: agnostic of the platform`);
  }
  const gen = readFileSync(DIR + "aid-flow.mjs", "utf8").replace(/^\/\/.*$/gm, "");
  assert.match(gen, /khai-cvi|tokens\.json/); assert.ok(!/#[0-9a-fA-F]{6}\b/.test(gen), "the generator copies no colour");
}
