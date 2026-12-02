// Case architecture/T2096 tests: architecture/F32
import assert from "node:assert/strict";
import { flow, near, FLOW_APPS } from "./lib.mjs";
export const id = 'architecture/T2096';
export const tests = ['architecture/F32'];
export const title = 'the actor diagram runs the input into one frame, the conceptual Actor, spanning its guarded workflow of three Controls joined by two connecting actions, the second of which is the act (no free-floating act step between Controls), then out to the output, with Hosting below the frame enabling it by an upward arrow, joined by arrows and by nothing else';
export function run() {
  for (const app of FLOW_APPS) {
    const { frame, box, ts, ls } = flow(assert, app);
    const inp = box("Work"), out = box("Effect"), host = box("Hosting");
    assert.equal(ts.filter((x) => x.s === "Control").length, 3, "three Controls, joined by two connecting actions");
    const cs = ts.filter((x) => x.s === "Control").sort((a, b) => a.x - b.x).map((t) => flow(assert, app).rs.filter((r) => t.x > r.x && t.x < r.x + r.w && t.y > r.y && t.y < r.y + r.h).sort((a, b) => a.w * a.h - b.w * b.h)[0]);
    const inside = (b) => b.x > frame.x && b.x + b.w < frame.x + frame.w && b.y > frame.y && b.y + b.h < frame.y + frame.h;
    assert.ok(inp.x + inp.w < frame.x && out.x > frame.x + frame.w, `${app}: the input is before the frame and the output after it`);
    assert.ok(cs.every(inside), "the guarded workflow lies inside the one frame");
    assert.ok(cs[0].x + cs[0].w < cs[1].x && cs[1].x + cs[1].w < cs[2].x, "the Controls run from left to right");
    for (const b of [...cs, inp, out]) near(assert, b.y + b.h / 2, cs[0].y + cs[0].h / 2, "one line");
    assert.ok(host.y > frame.y + frame.h, "Hosting is below the frame"); near(assert, host.x + host.w / 2, frame.x + frame.w / 2, "and centred under it");
    const hl = ls.filter((l) => l.y1 === l.y2), vl = ls.filter((l) => l.x1 === l.x2);
    assert.equal(ls.length, 5, `${app}: four arrows along the line and one up, no other`);
    const seq = [[inp.x + inp.w, frame.x], [cs[0].x + cs[0].w, cs[1].x], [cs[1].x + cs[1].w, cs[2].x], [frame.x + frame.w, out.x]];
    for (const [a, b] of seq) assert.ok(hl.some((l) => Math.abs(l.x1 - a) <= 0.5 && Math.abs(l.x2 - b) <= 0.5 && l.x2 > l.x1), `${app}: arrow ${a} to ${b}`);
    assert.ok(vl.some((l) => Math.abs(l.x1 - (host.x + host.w / 2)) <= 0.5 && Math.abs(l.y1 - host.y) <= 0.5 && Math.abs(l.y2 - (frame.y + frame.h)) <= 0.5 && l.y2 < l.y1), "Hosting enables the Actor by an upward arrow");
  }
}
