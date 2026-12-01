// Case architecture/T2068 tests: architecture/F29
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A108-engine-enforcement/", import.meta.url));
const TOL = 0.5, near = (a, b, m) => assert.ok(Math.abs(a - b) <= TOL, `${m}: ${a} vs ${b}`);
function svg() { const p = DIR + "engine-enforcement.svg"; assert.ok(existsSync(p), "architecture/A108 diagram does not exist"); return readFileSync(p, "utf8"); }
function rects(s) { return [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-f]{6})"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill: m[5], i: m.index })).filter((r) => r.w < 720); }
function texts(s) { return [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*font-family="([^"]*)"[^>]*fill="(#[0-9a-f]{6})">([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], font: m[3], fill: m[4], s: m[5] })); }
function lines(s) { return [...s.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="(#[0-9a-f]{6})"([^>]*)\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4], stroke: m[5], dashed: /stroke-dasharray/.test(m[6]) })); }
const STATIONS = ["Developing", "Integrating", "Promoting", "Publishing"];
export const id = 'architecture/T2068';
export const tests = ['architecture/F29'];
export const title = 'the arrows: Testing to Controls dashed Marsh (detection) and solid Sea (implements), Capabilities to Controls solid Sea, Controls down to Guard, Guard to each station singly, nothing from Review';
export function run() {
  const s = svg(), ls = lines(s), rs = rects(s);
  const box = (n) => { const t = texts(s).find((x) => x.s === n); assert.ok(t, n); return rs.find((r) => r.fill !== "#f3ede2" && Math.abs(r.x + r.w / 2 - t.x) <= TOL && t.y > r.y && t.y < r.y + r.h); };
  const [tst, ctl, cap, guard, review] = ["Testing", "Controls", "Capabilities", "Guard", "Review"].map(box);
  const fromTesting = ls.filter((l) => Math.abs(l.x1 - (tst.x + tst.w)) <= TOL && Math.abs(l.x2 - ctl.x) <= TOL); assert.equal(fromTesting.length, 2, "Testing points to Controls twice");
  const a = fromTesting.find((l) => l.dashed); assert.ok(a, "detection machinery: dashed"); assert.equal(a.stroke, "#6e7a4c", "Marsh");
  const a2 = fromTesting.find((l) => !l.dashed); assert.ok(a2, "implements controls, as a capability: solid"); assert.equal(a2.stroke, "#3a4a52", "Sea");
  const b = ls.find((l) => Math.abs(l.x1 - cap.x) <= TOL && Math.abs(l.x2 - (ctl.x + ctl.w)) <= TOL);
  assert.ok(b, "Capabilities points to Controls"); assert.equal(b.stroke, "#3a4a52", "Sea"); assert.ok(!b.dashed, "solid");
  const d = ls.find((l) => Math.abs(l.x1 - (ctl.x + ctl.w / 2)) <= TOL && Math.abs(l.y1 - (ctl.y + ctl.h)) <= TOL && Math.abs(l.y2 - guard.y) <= TOL);
  assert.ok(d, "Controls points down to Guard");
  const down = ls.filter((l) => Math.abs(l.y1 - (guard.y + guard.h)) <= TOL); assert.equal(down.length, 4, "one connector per station");
  for (const n of STATIONS) { const st = box(n); assert.equal(down.filter((l) => Math.abs(l.x2 - (st.x + st.w / 2)) <= TOL && Math.abs(l.y2 - st.y) <= TOL).length, 1, `Guard to ${n}`); }
  assert.equal(ls.length, 8, "no other arrow");
  assert.ok(!ls.some((l) => l.y1 <= review.y + review.h + TOL || l.y2 <= review.y + review.h + TOL), "Review is not a step in the chain: no arrow starts or ends at it");
}
