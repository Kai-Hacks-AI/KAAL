// Case architecture/T2063 tests: architecture/F28
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A107-product-packages-engine-enforcement/", import.meta.url));
const TOL = 0.5, near = (a, b, m) => assert.ok(Math.abs(a - b) <= TOL, `${m}: ${a} vs ${b}`);
function svg() { const p = DIR + "product-packages-engine-enforcement.svg"; assert.ok(existsSync(p), "architecture/A107 diagram does not exist"); return readFileSync(p, "utf8"); }
function rects(s) { return [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-f]{6})"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill: m[5], i: m.index })).filter((r) => r.w < 540); }
function texts(s) { return [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*font-family="([^"]*)"[^>]*fill="(#[0-9a-f]{6})">([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], font: m[3], fill: m[4], s: m[5] })); }
export const id = 'architecture/T2063';
export const tests = ['architecture/F28'];
export const title = 'the diagram is a 540 x 315 grid of four equal 180 x 90 boxes at columns 130 and 330 and rows 75 and 200';
export function run() {
  const s = svg(); assert.match(s, /viewBox="0 0 540 315"/);
  const boxes = rects(s).filter((r) => r.h === 90); assert.equal(boxes.length, 4);
  for (const [x, y] of [[130, 75], [330, 75], [130, 200], [330, 200]]) { const b = boxes.find((r) => Math.abs(r.x - x) <= TOL && Math.abs(r.y - y) <= TOL); assert.ok(b, `box at ${x},${y}`); near(b.w, 180, "width"); assert.equal(b.fill, "#fbf7ee", "Paper-warm"); }
  const t = texts(s).map((x) => x.s); for (const n of ["Solution N", ".kaal", "Solution N+1", "Engineering"]) assert.ok(t.includes(n), n);
}
