// Case architecture/T2064 tests: architecture/F28
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A107-product-packages-engine-enforcement/", import.meta.url));
const TOL = 0.5, near = (a, b, m) => assert.ok(Math.abs(a - b) <= TOL, `${m}: ${a} vs ${b}`);
function svg() { const p = DIR + "product-packages-engine-enforcement.svg"; assert.ok(existsSync(p), "architecture/A107 diagram does not exist"); return readFileSync(p, "utf8"); }
function rects(s) { return [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-f]{6})"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill: m[5], i: m.index })).filter((r) => r.w < 540); }
function texts(s) { return [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*font-family="([^"]*)"[^>]*fill="(#[0-9a-f]{6})">([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], font: m[3], fill: m[4], s: m[5] })); }
export const id = 'architecture/T2064';
export const tests = ['architecture/F28'];
export const title = 'two identical 180 x 215 shadow boxes, Sea and Brick, sit behind their columns offset 12 right and down and carry their labels in the gap in Newsreader Paper';
export function run() {
  const s = svg(), rs = rects(s), sh = rs.filter((r) => Math.abs(r.h - 215) <= TOL); assert.equal(sh.length, 2);
  const [left, right] = sh.sort((a, b) => a.x - b.x);
  near(left.x, 142, "x"); near(right.x, 342, "x"); for (const r of sh) { near(r.y, 87, "y"); near(r.w, 180, "w"); }
  assert.equal(left.fill, "#3a4a52", "Sea"); assert.equal(right.fill, "#8d3a2c", "Brick");
  for (const r of sh) for (const b of rs.filter((q) => q.h === 90)) assert.ok(r.i < b.i, "shadow drawn behind boxes");
  for (const [r, name] of [[left, "Product Packages"], [right, "Engine Enforcement"]]) {
    const t = texts(s).find((x) => x.s === name); assert.ok(t, name);
    assert.match(t.font, /^Newsreader/); assert.equal(t.fill, "#f3ede2", "Paper");
    assert.ok(t.y > 165 && t.y < 200, "label in the gap between Current and Change"); near(t.x, r.x + r.w / 2, "label centred on shadow"); }
}
