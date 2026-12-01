// Case architecture/T2057 tests: architecture/F27
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A106-engineering-lifecycle/", import.meta.url));
function load() {
  const p = DIR + "A106.md";
  assert.ok(existsSync(p), "architecture/A106 does not exist");
  const text = readFileSync(p, "utf8");
  const m = /```json lifecycle\r?\n([\s\S]*?)```/.exec(text);
  assert.ok(m, "A106 has no lifecycle block");
  return { text, lc: JSON.parse(m[1]) };
}
export const id = 'architecture/T2057';
export const tests = ['architecture/F27'];
export const title = 'the diagram carries two containers, a row of Plan Do Check Act, two equal Brick diamonds, a dashed Brick boundary, three Marsh feedback paths and the specified labels, and no counts, branches or control ids';
export function run() {
  load();
  const svg = readFileSync(DIR + "engineering-lifecycle.svg", "utf8");
  const num = (s) => s.split(" ").map(Number);
  const rects = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="(\d)"/g)].map((m) => m.slice(1, 5).map(Number));
  const boxes = rects.filter((r) => r[3] < 100), conts = rects.filter((r) => r[3] > 100);
  assert.equal(conts.length, 2, "two containers"); assert.equal(boxes.length, 4, "four elements");
  assert.equal(new Set(boxes.map((r) => r[1])).size, 1, "one row"); assert.equal(new Set(boxes.map((r) => r[2] + "x" + r[3])).size, 1, "equal sizes");
  const diamonds = [...svg.matchAll(/<path d="M([\d.]+),([\d.]+) L([\d.]+),([\d.]+) L([\d.]+),([\d.]+) L([\d.]+),([\d.]+) Z" fill="#8d3a2c"/g)];
  assert.equal(diamonds.length, 2, "two Brick diamonds");
  assert.equal(new Set(diamonds.map((m) => (m[5] - m[1]) + "x" + (m[8] - m[4]))).size, 1, "equal diamonds");
  assert.match(svg, /stroke="#8d3a2c"[^>]*stroke-dasharray/, "dashed Brick boundary");
  assert.equal([...svg.matchAll(/<path d="M[^"]*" fill="none" stroke="#6e7a4c"/g)].length, 3, "three Marsh feedback paths");
  assert.equal([...svg.matchAll(/>VALIDATE</g)].length, 2); for (const w of [">VERIFY<", ">RUBICON<", ">refine<", ">correct<", ">amend<"]) assert.ok(svg.includes(w), w);
  assert.ok(!/\b(PR|CTL\d+|kaal\/|hotfix\/|wire\/)/.test(svg.replace(/<desc[\s\S]*?<\/desc>/, "")), "no counts, branches or control ids");
}
