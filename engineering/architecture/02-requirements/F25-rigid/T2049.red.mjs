// Case architecture/T2049 tests: architecture/F25
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A104-rigid/", import.meta.url));
export const id = 'architecture/T2049';
export const tests = ['architecture/F25'];
export const title = 'A104 carries the RIGID assurance diagram as an SVG: the four labels, Testing & Review as VERIFY AND VALIDATE, both relationship kinds in a mixed-case legend (Structure: traces, Assurance: tests and reviews), no headline, colours and typefaces by CVI token';
export function run() {
  assert.ok(existsSync(DIR + "A104.md"), "architecture/A104 does not exist");
  const p = DIR + "rigid-verification.svg";
  assert.ok(existsSync(p), "A104 has no rigid-verification.svg");
  const svg = readFileSync(p, "utf8");
  for (const label of ['WHY', 'WHAT', 'WHAT NOT', 'WHERE', 'VERIFY AND VALIDATE', 'Testing', '&amp;', 'Review', 'Intent', 'Requirements', 'Architecture', 'Defect']) {
    assert.ok(svg.includes('>' + label + '<'), `diagram has no ${label}`);
  }
  assert.match(svg, /stroke-dasharray/, 'no dashed verification arrows');
  assert.match(svg, />Structure: traces</, 'no structure legend (solid arrow)');
  assert.match(svg, />Assurance: tests and reviews</, 'no assurance legend (dashed arrow)');
  assert.match(svg, /stroke-dasharray[^>]*marker-end="url\(#a-verify\)"/, 'no dashed assurance arrow');
  assert.match(svg, /<line(?![^>]*stroke-dasharray)[^>]*marker-end="url\(#a-struct\)"/, 'no solid structure arrow');
  assert.ok(!/<text[^>]*font-size="(50|18)px"/.test(svg), 'diagram has a headline or eyebrow');
  assert.ok(existsSync(DIR + "rigid-verification.mjs"), 'the diagram has no generator reading the CVI package');
}
