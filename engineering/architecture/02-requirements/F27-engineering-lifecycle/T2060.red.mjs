// Case architecture/T2060 tests: architecture/F27
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A106-engineering-lifecycle/", import.meta.url));
export const id = 'architecture/T2060';
export const tests = ['architecture/F27'];
export const title = 'the Hotfix diagram is Defect, Fix, Check with correct from Check back to Fix; the WIRE diagram is Source, Install, Check with correct from Check back to Install, never to Source; both without a validation gate, symmetric around the three elements, on one grid';
function read(file) {
  const svg = readFileSync(DIR + file, "utf8");
  const rects = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number)).filter((r) => r[2] < svg.length);
  const view = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg).slice(1).map(Number);
  const cont = rects.filter((r) => r[2] < view[0] - 1 && r[3] > 150), el = rects.filter((r) => r[3] <= 150).sort((a, b) => a[0] - b[0]);
  const texts = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], s: m[3] }));
  const back = [...svg.matchAll(/<path d="M([^"]*)" fill="none" stroke="#6e7a4c"/g)].map((m) => m[1].split(" L").map((p) => p.split(",").map(Number)));
  const flows = [...svg.matchAll(/<line [^>]*stroke="#3a4a52"/g)];
  return { svg, cont, el, texts, back, flows };
}
export function run() {
  assert.ok(existsSync(DIR + "A106.md"), "architecture/A106 does not exist");
  const grid = [];
  for (const [file, names, target] of [["hotfix-lifecycle.svg", ["Hotfixing", "Defect", "Fix", "Check"], "Fix"], ["wire-lifecycle.svg", ["Wiring", "Source", "Install", "Check"], "Install"]]) {
    const { svg, cont, el, texts, back, flows } = read(file);
    assert.equal(cont.length, 1, `${file}: one container`); assert.equal(el.length, 3, `${file}: three elements`);
    assert.equal(new Set(el.map((r) => r[2] + "x" + r[3])).size, 1, `${file}: equal elements`); assert.equal(new Set(el.map((r) => r[1])).size, 1, `${file}: one row`);
    assert.deepEqual(texts.map((t) => t.s).filter((s) => s !== "VERIFY" && s !== "correct").sort(), [...names].sort(), `${file}: the names`);
    const [c] = cont, left = el[0][0] - c[0], right = c[0] + c[2] - (el[2][0] + el[2][2]);
    assert.equal(left, right, `${file}: the container is symmetric around the three elements`);
    assert.ok(!/<path d="M[\d.,]+ L[\d.,]+ L[\d.,]+ L[\d.,]+ Z"/.test(svg) && !texts.some((t) => t.s === "VALIDATE"), `${file}: no validation gate or label`);
    assert.equal(flows.length, 2, `${file}: two forward connectors, Check ends the flow`);
    const mid = (r) => r[0] + r[2] / 2, check = el[2], verify = texts.find((t) => t.s === "VERIFY");
    assert.ok(verify && verify.x === mid(check) && verify.y < check[1], `${file}: VERIFY above Check`);
    assert.equal(back.length, 1, `${file}: one correct route`);
    const [start, , , end] = back[0];
    assert.equal(start[0], mid(check), `${file}: correct leaves Check`); assert.ok(start[1] >= check[1] + check[3], "from below Check");
    assert.equal(end[0], mid(el[1]), `${file}: correct returns to ${target}, the element before Check`);
    assert.ok(Math.min(...back[0].map((p) => p[1])) > check[1], "routed below the flow");
    const word = texts.find((t) => t.s === "correct"); assert.ok(word && word.y < Math.max(...back[0].map((p) => p[1])), "the label above its segment");
    assert.ok(!texts.some((t) => /Promot|Plan|Act\b|Amend|Refine|RUBICON|Review|hotfix\/|CTL\d|#\d|\bPRs?\b/.test(t.s)), `${file}: nothing from PDCA, Promotion, branches or review`);
    grid.push({ c, el: el.map((r) => r.join(" ")) });
  }
  assert.deepEqual(grid[0], grid[1], "WIRE and Hotfix on the same grid and dimensions");
}
