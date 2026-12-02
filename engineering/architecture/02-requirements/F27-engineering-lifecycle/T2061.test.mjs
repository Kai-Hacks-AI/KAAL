// Case architecture/T2061 tests: architecture/F27
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A106-engineering-lifecycle/", import.meta.url));
export const id = 'architecture/T2061';
export const tests = ['architecture/F27'];
export const title = 'the Promotion overview: Promoting is a central circle; Developing, Hotfixing and Wiring each synchronize with it by a pair of parallel opposed Sea arrows (a pull) meeting the lateral boxes at their upper inner corners; Publishing is a dashed Marsh push; the legend explains both; relationships, not coordinates';
const EPS = 3;                                              // geometry is judged by relationships within a few units, not by exact coordinates
export function run() {
  assert.ok(existsSync(DIR + "A106.md"), "architecture/A106 does not exist");
  const svg = readFileSync(DIR + "promotion-overview.svg", "utf8");
  const [vw, vh] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg).slice(1).map(Number);
  const circles = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#8d3a2c"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(circles.length, 1, "one Brick circle"); const [cx, cy, r] = circles[0];
  const boxes = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx/g)].map((m) => m.slice(1).map(Number));
  assert.equal(boxes.length, 4, "four boxes, no container"); assert.equal(new Set(boxes.map((b) => b[2] + "x" + b[3])).size, 1, "equal boxes");
  const texts = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], s: m[3] }));
  const at = (name) => { const t = texts.find((x) => x.s === name); return boxes.find((b) => t.x === b[0] + b[2] / 2 && t.y > b[1] && t.y < b[1] + b[3]); };
  const [pub, dev, hot, wir] = ["Publishing", "Developing", "Hotfixing", "Wiring"].map(at);
  assert.ok(pub[1] + pub[3] < cy - r && dev[1] > cy + r, "Publishing above and Developing below the circle");
  assert.ok(hot[0] + hot[2] < cx && hot[1] > cy && wir[0] > cx && wir[1] > cy && hot[1] === wir[1], "the lateral boxes lower left and lower right, on one row");
  const lines = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="(#[0-9a-f]{6})"([^>]*)\/>/g)].map((m) => ({ p: m.slice(1, 5).map(Number), col: m[5], dash: /stroke-dasharray/.test(m[6]), arrow: /marker-end/.test(m[6]) }));
  const sep = lines.find((l) => !l.arrow && l.p[1] === l.p[3]); assert.ok(sep && sep.p[1] > dev[1] + dev[3] && sep.p[1] < vh, "a separator between the diagram and the legend");
  const body = lines.filter((l) => l.arrow && l.p[1] < sep.p[1] && l.p[3] < sep.p[1]), legend = lines.filter((l) => l.arrow && l.p[1] > sep.p[1]);
  const solid = body.filter((l) => l.col === "#3a4a52" && !l.dash), pushes = body.filter((l) => l.col === "#6e7a4c" && l.dash);
  assert.equal(solid.length, 6, "three pairs of solid Sea arrows"); assert.equal(pushes.length, 1, "one dashed Marsh push");
  const d = (x, y) => Math.hypot(x - cx, y - cy), onCircle = (x, y, tol = EPS) => Math.abs(d(x, y) - r) <= tol;
  const dir = (l) => [l.p[2] - l.p[0], l.p[3] - l.p[1]], parallel = (a, b) => { const [ax, ay] = dir(a), [bx, by] = dir(b); return Math.abs(ax * by - ay * bx) <= 0.02 * Math.hypot(ax, ay) * Math.hypot(bx, by) && ax * bx + ay * by < 0; };
  for (const [b, inner] of [[hot, hot[0] + hot[2]], [wir, wir[0]]]) {
    const out = solid.find((l) => l.p[2] === inner && l.p[3] === b[1] && onCircle(l.p[0], l.p[1]));
    assert.ok(out, "an arrow leaves the circle and meets the box at its upper inner corner exactly");
    const back = solid.find((l) => l.p[0] === inner && l.p[1] > b[1] && l.p[1] < b[1] + b[3] && onCircle(l.p[2], l.p[3], 2 * EPS));
    assert.ok(back, "the return arrow starts on the adjoining vertical edge, below the corner, and ends at the circle");
    assert.ok(parallel(out, back), "the pair runs parallel, in opposite directions");
  }
  const vert = solid.filter((l) => l.p[0] === l.p[2] && Math.abs(l.p[0] - cx) < r);
  assert.equal(vert.length, 2, "a vertical pair"); assert.ok(parallel(vert[0], vert[1]), "opposed");
  assert.ok(Math.abs((vert[0].p[0] + vert[1].p[0]) / 2 - (dev[0] + dev[2] / 2)) <= 0.5, "centred on the Developing box");
  assert.ok(vert.every((l) => [l.p[1], l.p[3]].some((y) => Math.abs(y - dev[1]) <= 0.5) && [[l.p[0], l.p[1]], [l.p[2], l.p[3]]].some(([x, y]) => onCircle(x, y))), "each runs between the Developing box and the circle");
  const [push] = pushes; assert.ok(onCircle(push.p[0], push.p[1]) && push.p[0] === push.p[2] && Math.abs(push.p[3] - (pub[1] + pub[3])) <= 0.5 && push.p[1] > push.p[3], "the push leaves the circle for Publishing");
  assert.equal(legend.length, 3, "the legend has two opposed solid arrows and one dashed arrow");
  const lsolid = legend.filter((l) => !l.dash), ldash = legend.filter((l) => l.dash);
  assert.equal(lsolid.length, 2); assert.equal(ldash.length, 1); assert.equal(ldash[0].col, "#6e7a4c");
  assert.ok(parallel(lsolid[0], lsolid[1]) && lsolid[0].p[1] !== lsolid[1].p[1], "the pull legend: two separate parallel arrows, opposed");
  const labels = texts.filter((t) => t.y > sep.p[1]); assert.deepEqual(labels.map((t) => t.s).sort(), ["Push", "Synchronized Pull"]);
  assert.match(svg, /<text [^>]*font-family="'Source Serif 4'[^>]*>Synchronized Pull/, "the legend is set in Source Serif 4");
  const left = Math.min(...legend.flatMap((l) => [l.p[0], l.p[2]]), ...labels.map((t) => t.x)), right = Math.max(...legend.flatMap((l) => [l.p[0], l.p[2]]), ...labels.map((t) => t.x + 7 * t.s.length));
  assert.ok(Math.abs((left + right) / 2 - vw / 2) <= vw * 0.04, "the legend is centred");
  assert.deepEqual(texts.filter((t) => t.y < sep.p[1]).map((t) => t.s).sort(), ["Developing", "Hotfixing", "Promoting", "Publishing", "Wiring"], "no extra operation labels and no Syncing box");
}
