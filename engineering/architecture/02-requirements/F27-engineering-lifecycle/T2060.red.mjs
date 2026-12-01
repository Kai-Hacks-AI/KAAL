// Case architecture/T2060 tests: architecture/F27
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A106-engineering-lifecycle/", import.meta.url));
export const id = 'architecture/T2060';
export const tests = ['architecture/F27'];
export const title = 'the Hotfix and WIRE diagrams are separate from the PDCA one: one working container and Promoting, three equal elements and Promotion in one row, one Brick gate with VALIDATE, VERIFY above Check, one Marsh return below the flow, no dashed boundary, nothing operational';
export function run() {
  assert.ok(existsSync(DIR + "A106.md"), "architecture/A106 does not exist");
  for (const [file, words] of [["hotfix-lifecycle.svg", ["Hotfixing", "Defect", "Fix", "Check", "correct"]], ["wire-lifecycle.svg", ["Wiring", "Source", "Wire", "Check", "return"]]]) {
    const svg = readFileSync(DIR + file, "utf8");
    const rects = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number)).filter((r) => r[2] < 900);
    const cont = rects.filter((r) => r[3] > 150), el = rects.filter((r) => r[3] <= 150);
    assert.equal(cont.length, 2, `${file}: two containers`); assert.equal(el.length, 4, `${file}: four elements`);
    assert.equal(new Set(el.map((r) => r[2] + "x" + r[3])).size, 1); assert.equal(new Set(el.map((r) => r[1])).size, 1, "one row");
    assert.equal([...svg.matchAll(/<path d="M[\d.,]+ L[\d.,]+ L[\d.,]+ L[\d.,]+ Z" fill="#8d3a2c" stroke="#8d3a2c"/g)].length, 1, `${file}: one Brick gate`);
    assert.ok(!/stroke-dasharray/.test(svg), `${file}: no RUBICON boundary`);
    assert.equal([...svg.matchAll(/<path d="M[^"]*" fill="none" stroke="#6e7a4c"/g)].length, 1, `${file}: one Marsh return`);
    assert.equal([...svg.matchAll(/<line [^>]*stroke="#3a4a52"/g)].length, 4, `${file}: four forward connectors`);
    const words_ = [...svg.matchAll(/>([^<]+)</g)].map((m) => m[1]);
    for (const w of [...words, "Promoting", "Promotion", "VALIDATE", "VERIFY"]) assert.ok(words_.includes(w), `${file}: ${w}`);
    assert.ok(!words_.some((w) => /Plan|Act|Amend|Refine|RUBICON|CTL\d|#\d|kaal\/|\bPRs?\b/.test(w)), `${file}: nothing from PDCA or operational`);
  }
}
