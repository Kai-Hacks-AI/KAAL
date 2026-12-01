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
export const title = 'the diagram has no arrow, legend or element beyond the background, four boxes, two shadows and six labels';
export function run() {
  const s = svg(); assert.ok(!/<(line|path|polygon|polyline|circle|ellipse|marker|use|image|g)\b/.test(s.replace(/<defs>[\s\S]*?<\/defs>/, "")), "no further graphic element");
  assert.equal([...s.matchAll(/<rect /g)].length, 7); assert.equal([...s.matchAll(/<text /g)].length, 6);
}
