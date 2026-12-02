// Case architecture/T2066 tests: architecture/F29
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
export const id = 'architecture/T2066';
export const tests = ['architecture/F29'];
export const title = 'A108 is subordinate to A105 and states the Engine Enforcement consumer model, conceptual stations and relations without package dependencies';
export function run() {
  assert.ok(existsSync(DIR + "A108.md"), "architecture/A108 does not exist");
  const m = /```json relations\r?\n([\s\S]*?)```/.exec(readFileSync(DIR + "A108.md", "utf8")); assert.ok(m, "no relations block");
  const r = JSON.parse(m[1]);
  assert.equal(r.parent, "architecture/A105");
  assert.deepEqual(r.crosscutting, ["review"]);
  assert.deepEqual(r.contributes, [{ from: "testing", to: "controls", kind: "provides-engine" }, { from: "capabilities", to: "controls", kind: "elements" }]);
  assert.equal(r["testing-is"], "capability", "Testing is one more capability and is not drawn as an implementer of its own");
  assert.deepEqual(r.wires, { from: "guard", to: "controls" });
  assert.deepEqual(r.stations, STATIONS);
  assert.equal(r["station-level"], "conceptual", "the four stations are conceptual; instance-level station names are not reconciled here");
  assert.equal(r.model, "consumer", "a consumer cooperation model, not a package contract");
  assert.deepEqual(r.dependencies ?? [], [], "conceptual cooperation adds no package dependency");
}
