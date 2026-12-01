// Case architecture/T2110 tests: architecture/F32
import assert from "node:assert/strict";
import { families, relations, near } from "./lib.mjs";
export const id = 'architecture/T2110';
export const tests = ['architecture/F32'];
export const title = 'the families diagram draws, inside Controls, the Control strategies of the record in one row labelled JUDGE above the actor strategies of the record in one row labelled ACT, with the Consumer above and Hosting below, one upward arrow from Controls to the Consumer, a dashed wiring line without an arrowhead, one upward arrow from Hosting to Controls, and nothing else';
export function run() {
  const r = relations(assert).family, { by, ts, rs, ls, s } = families(assert);
  const cap = (x) => x.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
  const con = by("Consumer"), ctl = by("Controls"), host = by("Hosting");
  assert.ok(con.y + con.h < ctl.y && ctl.y + ctl.h < host.y, "Consumer, Controls, Hosting down the page");
  const rows = [[r["control-strategies"], "CONTROL STRATEGIES · JUDGE"], [r["actor-strategies"], "ACTOR STRATEGIES · ACT"]].map(([names, label]) => {
    const bs = names.map((n) => by(cap(n))), lab = ts.find((x) => x.s === label) ?? assert.fail(label);
    for (const b of bs) { near(assert, b.y, bs[0].y, "one row"); near(assert, b.w, bs[0].w, "equal"); assert.ok(b.x > ctl.x && b.x + b.w < ctl.x + ctl.w && b.y > ctl.y && b.y + b.h < ctl.y + ctl.h, "inside Controls"); }
    for (let i = 1; i < bs.length; i++) assert.ok(bs[i].x > bs[i - 1].x + bs[i - 1].w, "in the record's order, left to right");
    assert.ok(lab.y < bs[0].y && lab.y > ctl.y, "the row label sits above its row, inside Controls");
    return bs[0];
  });
  assert.ok(rows[0].y + rows[0].h < rows[1].y, "the Control strategies sit above the actor strategies");
  assert.deepEqual(ts.map((x) => x.s).sort(), [...r["control-strategies"], ...r["actor-strategies"]].map(cap).concat(["Consumer", "POLICY · COMPOSITION · WIRING", "Controls", "GOVERNANCE", "Hosting", "MECHANICS · ACTOR-NEUTRAL", "CONTROL STRATEGIES · JUDGE", "ACTOR STRATEGIES · ACT"]).sort(), "no other label");
  assert.equal(rs.length, 3 + r["control-strategies"].length + r["actor-strategies"].length);
  const arrows = ls.filter((l) => !l.dashed), wiring = ls.filter((l) => l.dashed);
  assert.equal(arrows.length, 2); for (const l of arrows) assert.ok(l.x1 === l.x2 && l.y2 < l.y1, "arrows point upward");
  assert.ok(arrows.some((l) => Math.abs(l.y1 - ctl.y) <= 0.5 && Math.abs(l.y2 - (con.y + con.h)) <= 0.5), "Controls enable the Consumer");
  assert.ok(arrows.some((l) => Math.abs(l.y1 - host.y) <= 0.5 && Math.abs(l.y2 - (ctl.y + ctl.h)) <= 0.5), "Hosting enables Controls");
  assert.equal(wiring.length, 1); assert.ok(Math.abs(Math.min(wiring[0].y1, wiring[0].y2) - (con.y + con.h)) <= 0.5 && Math.abs(Math.max(wiring[0].y1, wiring[0].y2) - ctl.y) <= 0.5, "the wiring joins Consumer and Controls");
  assert.ok(!/<line[^>]*stroke-dasharray[^>]*marker-end/.test(s), "and has no arrowhead");
}
