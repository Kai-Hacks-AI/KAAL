// Case architecture/T2096 tests: architecture/F32
import assert from "node:assert/strict";
import { flow, near, relations, cap, FLOW_APPS } from "./lib.mjs";
export const id = 'architecture/T2096';
export const tests = ['architecture/F32'];
export const title = 'each strategy diagram runs the input into a frame holding the Controls and the ALLOW gate, then the actor and its act, with a refusal from the gate to a No act box and the actor reaching Hosting below it, joined by arrows and by nothing else';
export function run() {
  const rec = Object.fromEntries(relations(assert).strategies.map((f) => [f.app, f]));
  for (const app of FLOW_APPS) {
    const { frame, diamond, box, ts, ls } = flow(assert, app), f = rec[app];
    const inp = box(f.input), ctl = box("Judge"), act = box(cap(f.act)), a = box(cap(f.app)), no = box("No act"), host = box("Hosting");
    assert.ok(inp.x + inp.w < frame.x, `${app}: the input is outside and before the frame`);
    assert.ok(ctl.x > frame.x && ctl.x + ctl.w < frame.x + frame.w && ctl.y > frame.y && ctl.y + ctl.h < frame.y + frame.h, "the Controls are inside the frame");
    assert.ok(ctl.x + ctl.w < diamond.cx - diamond.r && diamond.cx + diamond.r <= frame.x + frame.w, "the ALLOW follows the Controls, inside the frame");
    assert.ok(a.x > frame.x + frame.w && act.x > a.x + a.w, `${app}: the actor and its act are outside the frame, in that order`);
    for (const b of [ctl, a, act]) near(assert, b.y + b.h / 2, inp.y + inp.h / 2, "one line");
    near(assert, diamond.cy, inp.y + inp.h / 2, "the gate is on the line");
    near(assert, no.x + no.w / 2, diamond.cx, "No act is below the gate"); assert.ok(no.y > frame.y + frame.h, "and outside the frame");
    near(assert, host.x + host.w / 2, a.x + a.w / 2, "Hosting is below the actor"); assert.ok(host.y > a.y + a.h);
    const hs = [inp, ctl, { x: diamond.cx - diamond.r, w: 2 * diamond.r }, a, act];
    const hl = ls.filter((l) => l.y1 === l.y2), vl = ls.filter((l) => l.x1 === l.x2);
    assert.equal(ls.length, hs.length - 1 + 2, `${app}: four arrows along the line and two down, no other`);
    for (let i = 0; i < hs.length - 1; i++) assert.ok(hl.some((l) => Math.abs(l.x1 - (hs[i].x + hs[i].w)) <= 0.5 && Math.abs(l.x2 - hs[i + 1].x) <= 0.5), `${app}: arrow ${i}`);
    assert.ok(vl.some((l) => Math.abs(l.x1 - diamond.cx) <= 0.5 && Math.abs(l.y1 - (diamond.cy + diamond.r)) <= 0.5 && Math.abs(l.y2 - no.y) <= 0.5), "refusal arrow from the gate to No act");
    assert.ok(vl.some((l) => Math.abs(l.x1 - (a.x + a.w / 2)) <= 0.5 && Math.abs(l.y1 - (a.y + a.h)) <= 0.5 && Math.abs(l.y2 - host.y) <= 0.5), "the actor reaches Hosting");
  }
}
