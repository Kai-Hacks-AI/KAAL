// Case architecture/T2061 tests: architecture/F27
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A106-engineering-lifecycle/", import.meta.url));
export const id = 'architecture/T2061';
export const tests = ['architecture/F27'];
export const title = 'the Promotion overview is a central Brick circle Promoting with Developing below, Hotfixing lower left, Wiring lower right and Publishing above, four equal boxes, Sea arrows in and one out, no gates and no containers';
export function run() {
  assert.ok(existsSync(DIR + "A106.md"), "architecture/A106 does not exist");
  const svg = readFileSync(DIR + "promotion-overview.svg", "utf8");
  const circles = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#8d3a2c"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(circles.length, 1, "one Brick circle"); const [cx, cy, r] = circles[0];
  const boxes = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx/g)].map((m) => m.slice(1).map(Number));
  assert.equal(boxes.length, 4, "four boxes and no container"); assert.equal(new Set(boxes.map((b) => b[2] + "x" + b[3])).size, 1, "equal boxes");
  const texts = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], s: m[3] }));
  assert.deepEqual(texts.map((t) => t.s).sort(), ["Developing", "Hotfixing", "Promoting", "Publishing", "Wiring"]);
  const at = (name) => { const t = texts.find((x) => x.s === name); return boxes.find((b) => t.x === b[0] + b[2] / 2 && t.y > b[1] && t.y < b[1] + b[3]); };
  const [pub, dev, hot, wir] = ["Publishing", "Developing", "Hotfixing", "Wiring"].map(at);
  assert.ok(pub[1] + pub[3] < cy - r, "Publishing above the circle"); assert.equal(pub[0] + pub[2] / 2, cx);
  assert.ok(dev[1] > cy + r, "Developing below the circle"); assert.equal(dev[0] + dev[2] / 2, cx);
  assert.ok(hot[0] + hot[2] < cx && hot[1] > cy, "Hotfixing lower left"); assert.ok(wir[0] > cx && wir[1] > cy, "Wiring lower right");
  assert.equal(hot[1], wir[1], "the lateral boxes on one row"); assert.equal(cx - (hot[0] + hot[2] / 2), wir[0] + wir[2] / 2 - cx, "symmetric");
  const lines = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="#3a4a52"[^>]*marker-end/g)].map((m) => m.slice(1).map(Number));
  assert.equal(lines.length, 4, "four Sea arrows");
  const near = (a, b) => Math.abs(a - b) < 0.02, onCircle = (x, y) => near(Math.hypot(x - cx, y - cy), r);
  const up = lines.filter((l) => l[0] === l[2]); assert.equal(up.length, 2, "two vertical arrows");
  assert.ok(up.some((l) => l[1] > l[3] && l[1] === dev[1] && onCircle(l[2], l[3])), "Developing leads up into the circle");
  assert.ok(up.some((l) => onCircle(l[0], l[1]) && l[3] === pub[1] + pub[3]), "one arrow leaves the circle for Publishing");
  for (const [b, side] of [[hot, "right"], [wir, "left"]]) assert.ok(lines.some((l) => l[0] === (side === "right" ? b[0] + b[2] : b[0]) && l[1] === b[1] && onCircle(l[2], l[3]) && l[3] > cy), `${side} box leads from its upper inner corner into a lower quadrant`);
  assert.ok(!/<path d="M[^"]* Z"/.test(svg.replace(/<marker[\s\S]*?<\/marker>/, "")), "no validation gates");
  assert.ok(!texts.some((t) => /VALIDATE|Plan|Check|Act\b|RUBICON|CTL\d|#\d|kaal\/|\bPRs?\b/.test(t.s)), "nothing from inside the paths and nothing operational");
}
