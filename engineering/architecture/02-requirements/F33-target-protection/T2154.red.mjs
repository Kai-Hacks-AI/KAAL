// Case architecture/T2154 tests: architecture/F33
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A111-target-protection/", import.meta.url));
const TOL = 0.5, near = (a, b, m) => assert.ok(Math.abs(a - b) <= TOL, `${m}: ${a} vs ${b}`);
export const id = 'architecture/T2154';
export const tests = ['architecture/F33'];
export const title = 'The A111 diagram has the Consumer, three lane boxes, a Hosting and Foundation band, dashed Marsh wiring down and Sea arrows up, and nothing between the lanes';
export function run() {
  const p = DIR + "target-protection.svg"; assert.ok(existsSync(p), "architecture/A111 diagram does not exist");
  const s = readFileSync(p, "utf8");
  assert.match(s, /viewBox="0 0 720 460"/);
  const rects = [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-f]{6})"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill: m[5] })).filter((r) => r.w < 720);
  assert.equal(rects.length, 5, "Consumer, three lanes, base band");
  const [cons, g, c, t, base] = rects;
  near(cons.x, 39, "Consumer x"); near(cons.w, 642, "Consumer width"); near(base.w, 642, "band width");
  assert.ok(g.x < c.x && c.x < t.x && g.w === c.w && c.w === t.w, "three equal lane boxes");
  near(c.x + c.w / 2, 360, "Controls on the centre axis");
  const lines = [...s.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="(#[0-9a-f]{6})"([^>]*)\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4], stroke: m[5], dashed: /stroke-dasharray/.test(m[6]) }));
  assert.equal(lines.length, 6, "three wiring lines and three arrows");
  assert.equal(lines.filter((l) => l.dashed).length, 3, "consumer wiring is dashed");
  for (const l of lines) near(l.x1, l.x2, "every line is vertical, so none joins two lanes");
}
