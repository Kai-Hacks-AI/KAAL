// Case architecture/T2060 tests: architecture/F27
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A106-engineering-lifecycle/", import.meta.url));
export const id = 'architecture/T2060';
export const tests = ['architecture/F27'];
export const title = 'the Hotfix and WIRE diagrams are separate from the PDCA one: one container, three equal elements in one row, one filled Brick gate with VALIDATE, an outgoing arrow from the gate beyond the container and no Promotion, VERIFY above Check, one Marsh return below the flow, no dashed boundary, nothing operational';
export function run() {
  assert.ok(existsSync(DIR + "A106.md"), "architecture/A106 does not exist");
  for (const [file, words] of [["hotfix-lifecycle.svg", ["Hotfixing", "Defect", "Fix", "Check", "correct"]], ["wire-lifecycle.svg", ["Wiring", "Source", "Wire", "Check", "return"]]]) {
    const svg = readFileSync(DIR + file, "utf8");
    const rects = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number)).filter((r) => r[2] < 900);
    const cont = rects.filter((r) => r[3] > 150), el = rects.filter((r) => r[3] <= 150);
    assert.equal(cont.length, 1, `${file}: one container`); assert.equal(el.length, 3, `${file}: three elements`);
    assert.equal(new Set(el.map((r) => r[2] + "x" + r[3])).size, 1); assert.equal(new Set(el.map((r) => r[1])).size, 1, "one row");
    assert.equal([...svg.matchAll(/<path d="M[\d.,]+ L[\d.,]+ L[\d.,]+ L[\d.,]+ Z" fill="#8d3a2c" stroke="#8d3a2c"/g)].length, 1, `${file}: one Brick gate`);
    assert.ok(!/stroke-dasharray/.test(svg), `${file}: no RUBICON boundary`);
    assert.equal([...svg.matchAll(/<path d="M[^"]*" fill="none" stroke="#6e7a4c"/g)].length, 1, `${file}: one Marsh return`);
    const lines = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"[^>]*stroke="#3a4a52"/g)].map((m) => m.slice(1).map(Number));
    assert.equal(lines.length, 4, `${file}: three forward connectors and one outgoing`);
    assert.ok(Math.max(...lines.map((l) => l[2])) > cont[0][0] + cont[0][2], `${file}: the outgoing arrow leaves the container`);
    const words_ = [...svg.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].map((m) => m[1]);
    for (const w of [...words, "VALIDATE", "VERIFY"]) assert.ok(words_.includes(w), `${file}: ${w}`);
    assert.ok(!words_.some((w) => /Promot|Plan|Act|Amend|Refine|RUBICON|CTL\d|#\d|kaal\/|\bPRs?\b/.test(w)), `${file}: nothing from PDCA or operational`);
  }
}
