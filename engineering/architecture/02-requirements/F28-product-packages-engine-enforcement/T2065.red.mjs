// Case architecture/T2065 tests: architecture/F28
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A107-product-packages-engine-enforcement/", import.meta.url));
const TOL = 0.5, near = (a, b, m) => assert.ok(Math.abs(a - b) <= TOL, `${m}: ${a} vs ${b}`);
function svg() { const p = DIR + "product-packages-engine-enforcement.svg"; assert.ok(existsSync(p), "architecture/A107 diagram does not exist"); return readFileSync(p, "utf8"); }
function rects(s) { return [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-f]{6})"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill: m[5], i: m.index })).filter((r) => r.w < 540); }
function texts(s) { return [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*font-family="([^"]*)"[^>]*fill="(#[0-9a-f]{6})">([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], font: m[3], fill: m[4], s: m[5] })); }
export const id = 'architecture/T2065';
export const tests = ['architecture/F28'];
export const title = 'the matrix axes are visible and correctly associated (Moved over the Solution column, Moving over the Delivery column, Current and Change beside their rows) and nothing else is added: no arrow or legend, twelve labels in all';
export function run() {
  const s = svg(); assert.ok(!/<(line|path|polygon|polyline|circle|ellipse|marker|use|image|g)\b/.test(s.replace(/<defs>[\s\S]*?<\/defs>/, "")), "no further graphic element");
  assert.equal([...s.matchAll(/<rect /g)].length, 7); assert.equal([...s.matchAll(/<text /g)].length, 12);
  const T = texts(s), at = (n) => { const t = T.find((x) => x.s === n); assert.ok(t, n); return t; };
  const colX = { left: 130 + 90, right: 330 + 90 }, rowY = { current: 75 + 45, change: 200 + 45 };
  for (const [n, x] of [["Moved", colX.left], ["Solution Architecture", colX.left], ["Moving", colX.right], ["Delivery Architecture", colX.right]]) { near(at(n).x, x, n + " column"); assert.ok(at(n).y < 75, n + " above the boxes"); }
  assert.ok(at("Moved").y < at("Solution Architecture").y && at("Moving").y < at("Delivery Architecture").y, "dimension above its architecture name");
  for (const [n, y] of [["Current", rowY.current], ["Change", rowY.change]]) { near(at(n).y, y, n + " row"); assert.ok(at(n).x < 130, n + " left of the boxes"); }
}
