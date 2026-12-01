// Case architecture/T2093 tests: architecture/F32
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { layout, DIR } from "./lib.mjs";
export const id = 'architecture/T2093';
export const tests = ['architecture/F32'];
export const title = 'the diagram uses khai-cvi colours and fonts read at build time, each app carries its centred authority label above its name and its act below it, and nothing else is drawn: no principle band, station, lifecycle, Publisher, Promoter or legend';
export function run() {
  const { ts, rs, by } = layout(assert);
  const APPS = [["Approve", "CONSENTS", "approves work"], ["Inspect", "ATTESTS", "inspects work"], ["Dispatch", "INITIATES", "dispatches work"]];
  for (const [n, auth, act] of APPS) {
    const nm = ts.find((x) => x.s === n), a = ts.find((x) => x.s === auth), c = ts.find((x) => x.s === act); assert.ok(nm && a && c, n);
    assert.match(nm.font, /^Newsreader/); assert.match(a.font, /^'?IBM Plex Mono/); assert.equal(a.fill, "#5b5246");
    for (const x of [a, c]) assert.ok(Math.abs(x.x - nm.x) <= 0.5, `${x.s} centred on ${n}`);
    assert.ok(a.y < nm.y - 8 && c.y > nm.y + 8, `${auth} above, ${act} below ${n}`);
    const b = by(n); assert.ok(a.y > b.y && c.y < b.y + b.h, "all inside the app box");
  }
  assert.deepEqual(ts.map((x) => x.s).sort(), [...APPS.flat(), "Consumer", "POLICY · COMPOSITION · WIRING", "Controls", "GOVERNANCE", "Hosting", "MECHANICS", "WORKFLOW PER CONTEXT", "WORKFLOW PER CONTEXT", "WORKFLOW PER CONTEXT", "ALLOW", "ALLOW", "ALLOW"].sort(), "no other label");
  assert.ok(rs.every((r) => ["#fbf7ee", "#f3ede2"].includes(r.fill)), "boxes are Paper-warm or Paper");
  const gen = readFileSync(DIR + "apps-and-roles.mjs", "utf8").replace(/^\/\/.*$/gm, "");
  assert.match(gen, /khai-cvi|tokens\.json/); assert.ok(!/#[0-9a-fA-F]{6}\b/.test(gen), "the generator copies no colour");
}
