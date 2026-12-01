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
export const title = 'the matrix axes are visible and correctly associated (MOVED and Solution Architecture over the Solution column, MOVING and Delivery Architecture over the Delivery column, CURRENT and CHANGE beside their rows, at the sketched baselines) and nothing else is added: no arrow or legend, twelve labels in all';
export function run() {
  const s = svg(); assert.ok(!/<(line|path|polygon|polyline|circle|ellipse|marker|use|image|g)\b/.test(s.replace(/<defs>[\s\S]*?<\/defs>/, "")), "no further graphic element");
  assert.equal([...s.matchAll(/<rect /g)].length, 7); assert.equal([...s.matchAll(/<text /g)].length, 12);
  const T = texts(s), at = (n) => { const t = T.find((x) => x.s === n); assert.ok(t, n); return t; };
  // Text baselines of the Owner-aligned sketch, tolerance 0.5.
  const spec = [["MOVED", 220, 25, /^'?IBM Plex Mono/, "#5b5246"], ["MOVING", 420, 25, /^'?IBM Plex Mono/, "#5b5246"], ["Solution Architecture", 220, 48, /^Newsreader/, "#16130f"], ["Delivery Architecture", 420, 48, /^Newsreader/, "#16130f"], ["CURRENT", 65, 123, /^'?IBM Plex Mono/, "#5b5246"], ["CHANGE", 65, 248, /^'?IBM Plex Mono/, "#5b5246"]];
  for (const [n, x, y, font, fill] of spec) { const t = at(n); near(t.x, x, n + " x"); near(t.y, y, n + " baseline"); assert.match(t.font, font, n + " type"); assert.equal(t.fill, fill, n + " colour"); }
  assert.ok(at("MOVED").y < at("Solution Architecture").y && at("MOVING").y < at("Delivery Architecture").y, "dimension above its architecture name");
  assert.ok(at("CURRENT").x < 130 && at("CHANGE").x < 130 && at("CURRENT").y < at("CHANGE").y, "row labels left of their rows, Current above Change");
}
