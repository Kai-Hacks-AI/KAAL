// Case architecture/T2074 tests: architecture/F30
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { layout, DIR, STATIONS } from "./lib.mjs";
export const id = 'architecture/T2074';
export const tests = ['architecture/F30'];
export const title = 'the diagram uses khai-cvi colours and fonts read at build time, each app box carries its centred role label above its name, and nothing else is drawn: no Publisher, no Promoter, no legend';
export function run() {
  const { ts, rs, by } = layout(assert);
  const ROLES = [["Dispatcher", "RAISES PROMOTION"], ["Inspector", "SIGNS VERDICTS"], ["Approver", "APPROVES SYNC"]];
  for (const [n, l] of ROLES) {
    const nm = ts.find((x) => x.s === n), lab = ts.find((x) => x.s === l); assert.ok(nm && lab, `${n} and ${l}`);
    assert.match(nm.font, /^Newsreader/); assert.match(lab.font, /^'?IBM Plex Mono/); assert.equal(lab.fill, "#5b5246");
    assert.ok(Math.abs(lab.x - nm.x) <= 0.5, `${l} centred on ${n}`); assert.ok(lab.y < nm.y - 8, `${l} above ${n}`);
    const b = by(n); assert.ok(lab.y > b.y && lab.y < nm.y, `${l} inside the ${n} box`);
  }
  assert.deepEqual(ts.map((x) => x.s).sort(), [...STATIONS, "PLAN", "DO", "CHECK", "RUBICON", "ACT", "PROMOTION", ...ROLES.flat()].sort(), "no other label");
  assert.ok(!ts.some((x) => /publish(er)?\b.*app|promoter|legend/i.test(x.s)), "no Publisher or Promoter app");
  assert.ok(rs.every((r) => ["#fbf7ee", "#f3ede2"].includes(r.fill)), "boxes are Paper-warm or Paper");
  const gen = readFileSync(DIR + "apps-and-roles.mjs", "utf8").replace(/^\/\/.*$/gm, "");
  assert.match(gen, /khai-cvi|tokens\.json/); assert.ok(!/#[0-9a-fA-F]{6}\b/.test(gen), "the generator copies no colour");
}
