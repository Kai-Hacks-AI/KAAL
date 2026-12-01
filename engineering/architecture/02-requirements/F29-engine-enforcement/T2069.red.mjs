// Case architecture/T2069 tests: architecture/F29
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A108-engine-enforcement/", import.meta.url));
const TOL = 0.5, near = (a, b, m) => assert.ok(Math.abs(a - b) <= TOL, `${m}: ${a} vs ${b}`);
function svg() { const p = DIR + "engine-enforcement.svg"; assert.ok(existsSync(p), "architecture/A108 diagram does not exist"); return readFileSync(p, "utf8"); }
function rects(s) { return [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-f]{6})"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill: m[5], i: m.index })).filter((r) => r.w < 720); }
function texts(s) { return [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*font-family="([^"]*)"[^>]*fill="(#[0-9a-f]{6})">([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], font: m[3], fill: m[4], s: m[5] })); }
function lines(s) { return [...s.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="(#[0-9a-f]{6})"([^>]*)\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4], stroke: m[5], dashed: /stroke-dasharray/.test(m[6]) })); }
const STATIONS = ["Developing", "Integrating", "Promoting", "Publishing"];
export const id = 'architecture/T2069';
export const tests = ['architecture/F29'];
export const title = 'Guard is a Brick band labelled ENGINE ENFORCEMENT and each named box carries its centred contextual label, the stations are the repository stations, colours and fonts come from khai-cvi, and nothing else is drawn';
export function run() {
  const s = svg(), rs = rects(s), ts = texts(s);
  const g = rs.find((r) => r.fill === "#8d3a2c"); assert.ok(g, "Guard is Brick"); near(g.w, 642, "span");
  assert.equal(rs.filter((r) => r.fill === "#8d3a2c").length, 1, "Brick once");
  const gt = ts.find((x) => x.s === "Guard"); assert.match(gt.font, /^Newsreader/); assert.equal(gt.fill, "#f3ede2", "Paper");
  const CTX = [["Review", "VALIDATION"], ["Testing", "VERIFICATION"], ["Controls", "GOVERNANCE"], ["Capabilities", "OWNERSHIP"], ["Guard", "ENGINE ENFORCEMENT"]];
  for (const [n, l] of CTX) {
    const nm = ts.find((x) => x.s === n), lab = ts.find((x) => x.s === l); assert.ok(lab, `contextual label ${l}`);
    assert.match(lab.font, /^'?IBM Plex Mono/); assert.equal(lab.fill, n === "Guard" ? "#f3ede2" : "#5b5246", "Paper on Guard, Ink-soft elsewhere");
    near(lab.x, nm.x, `${l} centred on ${n}`); assert.ok(lab.y < nm.y - 8, `${l} above ${n}`);
    const r = rs.find((q) => nm.x > q.x && nm.x < q.x + q.w && nm.y > q.y && nm.y < q.y + q.h); assert.ok(lab.y > r.y && lab.y < nm.y, `${l} inside the ${n} box`);
  }
  assert.deepEqual(ts.map((x) => x.s).sort(), ["Review", "Testing", "Controls", "Capabilities", "Guard", "VALIDATION", "VERIFICATION", "GOVERNANCE", "OWNERSHIP", "ENGINE ENFORCEMENT", ...STATIONS].sort(), "no other label: no control type, strategy, Ratchet, Drift, library or mechanism");
  const st = readFileSync(fileURLToPath(new URL("../../../../packages/kaal-engineering/13-source/controls/stations.mjs", import.meta.url)), "utf8");
  for (const n of STATIONS) assert.ok(st.includes(`'${n}'`), `${n} is a station of this repository`);
  for (const n of ["Collecting", "Hotfixing", "Wiring"]) assert.ok(!ts.some((x) => x.s === n), `${n} is an Integrating branch, not a station box`);
  const gen = readFileSync(fileURLToPath(new URL("../../03-architecture/A108-engine-enforcement/engine-enforcement.mjs", import.meta.url)), "utf8").replace(/^\/\/.*$/gm, "");
  assert.match(gen, /khai-cvi|tokens\.json/); assert.ok(!/#[0-9a-fA-F]{6}\b/.test(gen), "the generator copies no colour");
}
