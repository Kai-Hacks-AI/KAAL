// Case architecture/T2067 tests: architecture/F29
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A108-engine-enforcement/", import.meta.url));
const TOL = 0.5, near = (a, b, m) => assert.ok(Math.abs(a - b) <= TOL, `${m}: ${a} vs ${b}`);
function svg() { const p = DIR + "engine-enforcement.svg"; assert.ok(existsSync(p), "architecture/A108 diagram does not exist"); return readFileSync(p, "utf8"); }
function rects(s) { return [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-f]{6})"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill: m[5], i: m.index })).filter((r) => r.w < 720); }
function texts(s) { return [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*font-family="([^"]*)"[^>]*fill="(#[0-9a-f]{6})">([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], font: m[3], fill: m[4], s: m[5] })); }
function lines(s) { return [...s.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="(#[0-9a-f]{6})"([^>]*)\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4], stroke: m[5], dashed: /stroke-dasharray/.test(m[6]) })); }
const STATIONS = ["Developing", "Collecting", "Integrating", "Promoting", "Publishing", "Hotfixing", "Wiring"];
export const id = 'architecture/T2067';
export const tests = ['architecture/F29'];
export const title = 'the diagram is a 720 x 480 grid: Review and Guard span 642, three equal boxes, seven equal station boxes, each row centred';
export function run() {
  const s = svg(); assert.match(s, /viewBox="0 0 720 480"/);
  const rs = rects(s), by = (name) => { const t = texts(s).find((x) => x.s === name); assert.ok(t, name); return rs.filter((r) => r.fill !== "#f3ede2" && Math.abs(r.x + r.w / 2 - t.x) <= TOL && t.y > r.y && t.y < r.y + r.h)[0]; };
  const review = by("Review"), guard = by("Guard"); assert.ok(review && guard);
  for (const r of [review, guard]) { near(r.x, 39, "x"); near(r.w, 642, "span"); }
  assert.ok(review.y < by("Controls").y && by("Controls").y < guard.y, "Review above the middle row above Guard");
  const mid = ["Testing", "Controls", "Capabilities"].map(by); assert.ok(mid.every(Boolean));
  for (const b of mid) { near(b.w, mid[0].w, "equal width"); near(b.h, mid[0].h, "equal height"); near(b.y, mid[0].y, "one row"); }
  assert.ok(mid[0].x < mid[1].x && mid[1].x < mid[2].x, "order Testing, Controls, Capabilities");
  near(mid[1].x + mid[1].w / 2, 360, "Controls on the centre axis");
  const st = STATIONS.map(by); assert.ok(st.every(Boolean), "a box for every station");
  for (const b of st) { near(b.w, st[0].w, "equal width"); near(b.h, st[0].h, "equal height"); near(b.y, st[0].y, "one row"); assert.ok(b.y > guard.y + guard.h, "below Guard"); }
  for (let i = 1; i < st.length; i++) assert.ok(st[i].x > st[i - 1].x, "stations in order");
  near(st[0].x, 39, "first station at the left edge"); near(st[6].x + st[6].w, 681, "last station at the right edge");
}
