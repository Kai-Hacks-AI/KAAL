// Case architecture/T2061 tests: architecture/F27
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A106-engineering-lifecycle/", import.meta.url));
export const id = 'architecture/T2061';
export const tests = ['architecture/F27'];
export const title = 'the Promotion diagram shows the Development, Hotfix and Wire paths, each ending at its own filled Brick gate, converging on one Promotion element and entering it once, drawn once and not repeated in the path diagrams';
export function run() {
  assert.ok(existsSync(DIR + "A106.md"), "architecture/A106 does not exist");
  const svg = readFileSync(DIR + "promotion-convergence.svg", "utf8");
  const rects = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number)).filter((r) => r[2] < 900);
  const cont = rects.filter((r) => r[3] > 150), el = rects.filter((r) => r[3] <= 150);
  assert.equal(cont.length, 2, "two containers"); assert.equal(el.length, 4, "three paths and Promotion");
  assert.equal(new Set(el.map((r) => r[2] + "x" + r[3])).size, 1, "equal elements");
  const paths = el.filter((r) => r[0] === Math.min(...el.map((e) => e[0])));
  assert.equal(paths.length, 3, "three paths in one column"); assert.equal(new Set(paths.map((r) => r[1])).size, 3, "three rows");
  const gates = [...svg.matchAll(/<path d="M([\d.]+),([\d.]+) L([\d.]+),([\d.]+) L([\d.]+),([\d.]+) L([\d.]+),([\d.]+) Z" fill="#8d3a2c" stroke="#8d3a2c"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(gates.length, 3, "three filled Brick gates"); assert.equal(new Set(gates.map((g) => g[0])).size, 1, "one column");
  const rowsY = paths.map((r) => r[1] + r[3] / 2).sort((a, b) => a - b), gateY = gates.map((g) => g[3]).sort((a, b) => a - b);
  assert.deepEqual(gateY, rowsY, "each gate on its own path's row");
  const arrows = [...svg.matchAll(/<line [^>]*marker-end/g)];
  assert.equal(arrows.length, 1, "one arrow enters Promotion");
  const texts = [...svg.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].map((m) => m[1]);
  for (const w of ["Paths", "Development", "Hotfix", "Wire", "Promotion"]) assert.ok(texts.includes(w), w);
  assert.equal(texts.filter((w) => w === "VALIDATE").length, 3);
  assert.ok(!texts.some((w) => /Plan|Check|Act\b|RUBICON|CTL\d|#\d|kaal\/|\bPRs?\b/.test(w)), "nothing from the paths' inside or operational");
}
