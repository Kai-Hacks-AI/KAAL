// Case architecture/T2062 tests: architecture/F28
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A107-product-packages-engine-enforcement/", import.meta.url));
const TOL = 0.5, near = (a, b, m) => assert.ok(Math.abs(a - b) <= TOL, `${m}: ${a} vs ${b}`);
function svg() { const p = DIR + "product-packages-engine-enforcement.svg"; assert.ok(existsSync(p), "architecture/A107 diagram does not exist"); return readFileSync(p, "utf8"); }
function rects(s) { return [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-f]{6})"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill: m[5], i: m.index })).filter((r) => r.w < 540); }
function texts(s) { return [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*font-family="([^"]*)"[^>]*fill="(#[0-9a-f]{6})">([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], font: m[3], fill: m[4], s: m[5] })); }
export const id = 'architecture/T2062';
export const tests = ['architecture/F28'];
export const title = 'A107 is subordinate to A105 and states Product Packages spanning Solution N and N+1, Engine Enforcement spanning .kaal and Engineering';
export function run() {
  assert.ok(existsSync(DIR + "A107.md"), "architecture/A107 does not exist");
  const m = /```json relations\r?\n([\s\S]*?)```/.exec(readFileSync(DIR + "A107.md", "utf8")); assert.ok(m, "no relations block");
  const r = JSON.parse(m[1]);
  assert.equal(r.parent, "architecture/A105");
  assert.deepEqual(r["product-packages"].spans, ["solution-n", "solution-n+1"]);
  assert.deepEqual(r["engine-enforcement"].spans, ["kaal", "engineering"]);
}
