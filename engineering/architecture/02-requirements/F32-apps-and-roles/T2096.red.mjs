// Case architecture/T2096 tests: architecture/F32
import assert from "node:assert/strict";
import { flow, near, relations, cap, FLOW_APPS } from "./lib.mjs";
export const id = 'architecture/T2096';
export const tests = ['architecture/F32'];
export const title = 'each flow diagram runs input, then the series of Controls of its workflow expectation inside a frame, then the ALLOW gate, then the app and its act outside the frame, joined in that order by arrows and by nothing else';
export function run() {
  const rec = Object.fromEntries(relations(assert).flows.map((f) => [f.app, f]));
  for (const app of FLOW_APPS) {
    const { frame, diamond, box, ts, ls } = flow(assert, app), f = rec[app], n = f.controls.length;
    const inp = box(f.input), act = box(cap(f.act)), a = box(cap(f.app)), cs = f.controls.map((c) => box(c.fact));
    assert.equal(cs.length, n);
    for (let i = 1; i < n; i++) { assert.ok(cs[i].x > cs[i - 1].x + cs[i - 1].w, `${app}: controls in sequence`); near(assert, cs[i].x - (cs[i - 1].x + cs[i - 1].w), cs[1].x - (cs[0].x + cs[0].w), "equal gaps"); }
    for (const c of cs) { near(assert, c.w, cs[0].w, "equal"); near(assert, c.y, cs[0].y, "one row"); }
    assert.ok(inp.x + inp.w < frame.x, `${app}: the input is outside and before the frame`);
    for (const c of cs) assert.ok(c.x > frame.x && c.x + c.w < frame.x + frame.w && c.y > frame.y && c.y + c.h < frame.y + frame.h, "every control is inside the frame");
    assert.ok(cs[n - 1].x + cs[n - 1].w < diamond.cx - diamond.r, "the ALLOW follows the last control");
    assert.ok(diamond.cx + diamond.r <= frame.x + frame.w, "and is inside the frame");
    assert.ok(a.x > frame.x + frame.w && act.x > a.x + a.w, `${app}: the app and its act are outside the frame, in that order`);
    near(assert, a.y + a.h / 2, cs[0].y + cs[0].h / 2, "one line"); near(assert, act.y + act.h / 2, a.y + a.h / 2, "one line");
    const xs = [inp, ...cs, { x: diamond.cx - diamond.r, w: 2 * diamond.r }, a, act];
    assert.equal(ls.length, xs.length - 1, `${app}: one arrow between each consecutive pair, no other`);
    for (let i = 0; i < xs.length - 1; i++) assert.ok(ls.some((l) => Math.abs(l.x1 - (xs[i].x + xs[i].w)) <= 0.5 && Math.abs(l.x2 - xs[i + 1].x) <= 0.5 && l.y1 === l.y2), `${app}: arrow ${i}`);
    assert.ok(ts.some((x) => x.s === "ACTS") && ts.some((x) => x.s === "ALLOW"));
  }
}
