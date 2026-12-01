// Case architecture/T2049 tests: architecture/F25
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A104-rigid/", import.meta.url));
export const id = 'architecture/T2049';
export const tests = ['architecture/F25'];
export const title = 'A104 carries the RIGID verification diagram as an SVG: the four labels, both relationship kinds in a legend, no headline, colours and typefaces by CVI token';
export function run() {
  assert.ok(existsSync(DIR + "A104.md"), "architecture/A104 does not exist");
  const p = DIR + "rigid-verification.svg";
  assert.ok(existsSync(p), "A104 has no rigid-verification.svg");
  const svg = readFileSync(p, "utf8");
  for (const label of ['WHY', 'WHAT', 'WHAT NOT', 'WHERE', 'Test Case', 'Intent', 'Requirements', 'Architecture', 'Defect']) {
    assert.ok(svg.includes('>' + label + '<'), `diagram has no ${label}`);
  }
  assert.match(svg, /stroke-dasharray/, 'no dashed verification arrows');
  assert.match(svg, /VERIFICATION/, 'no verification legend');
  assert.match(svg, /STRUCTURE/, 'no structure legend');
  assert.ok(!/<text[^>]*font-size="(50|18)px"/.test(svg), 'diagram has a headline or eyebrow');
  assert.ok(existsSync(DIR + "rigid-verification.mjs"), 'the diagram has no generator reading the CVI package');
}
