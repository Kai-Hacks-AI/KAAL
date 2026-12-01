// Case architecture/T2053 tests: architecture/F26
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A105-solution-delivery/", import.meta.url));
function load() {
  const p = DIR + "A105.md";
  assert.ok(existsSync(p), "architecture/A105 does not exist");
  const text = readFileSync(p, "utf8");
  const m = /```json principle\r?\n([\s\S]*?)```/.exec(text);
  assert.ok(m, "A105 has no principle block");
  return { text, principle: JSON.parse(m[1]) };
}
export const id = 'architecture/T2053';
export const tests = ['architecture/F26'];
export const title = 'the diagram carries two equal containers, a consistent grid of equal elements, two horizontal arrows, no vertical arrow, two textPath curved arrows in Brick with Paper type, and no headline';
export function run() {
  load();
  const svg = readFileSync(DIR + "solution-delivery.svg", "utf8");
  const rects = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number)).filter((r) => r[2] < 400);
  const big = rects.filter((r) => r[3] > 150), small = rects.filter((r) => r[3] <= 150);
  assert.equal(big.length, 2, "two containers"); assert.equal(big[0][2], big[1][2]); assert.equal(big[0][3], big[1][3]);
  assert.equal(small.length, 4, "four elements"); assert.equal(new Set(small.map((r) => r[2] + "x" + r[3])).size, 1, "equal elements");
  assert.equal(new Set(small.map((r) => r[1])).size, 2, "two rows"); assert.equal(new Set(small.map((r) => r[0])).size, 2, "two columns");
  const lines = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(lines.length, 2); for (const [, y1, , y2] of lines) assert.equal(y1, y2, "horizontal");
  assert.equal([...svg.matchAll(/<textPath/g)].length, 2);
  for (const w of ["develops", "enables"]) assert.match(svg, new RegExp(`<textPath[^>]*>${w}</textPath>`));
  assert.equal([...svg.matchAll(/<path d="M[^"]*" fill="#8d3a2c"/g)].length, 2, "two Brick arrows");
  assert.match(svg, /fill="#f3ede2" text-anchor="middle" dy="[\d.]+"><textPath/);
  assert.ok(!/<(h1|tspan)\b/.test(svg), "no headline");
}
