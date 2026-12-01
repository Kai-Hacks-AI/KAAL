// Case architecture/T2092 tests: architecture/F32
import assert from "node:assert/strict";
import { layout, near } from "./lib.mjs";
export const id = 'architecture/T2092';
export const tests = ['architecture/F32'];
export const title = 'the layers read top to bottom: Consumer, Controls holding the three Actor strategies, Hosting; every arrow points upward and means enables, and the only ones are Hosting enabling each actor with mechanics; there is no arrow from an actor to the Consumer, the Consumer reaches Controls only by a dashed wiring line without an arrowhead, there is no relation between actors, no gate shape and no principle band is drawn';
export function run() {
  const { s, by, ls, rs, ts } = layout(assert);
  const con = by("Consumer"), ctl = by("Controls"), host = by("Hosting"), a = ["Approve", "Inspect", "Dispatch"].map(by);
  for (const band of [con, ctl, host]) { near(assert, band.x, con.x, "bands share a left edge"); near(assert, band.w, con.w, "and a width"); }
  for (const app of a) assert.ok(app.x > ctl.x && app.x + app.w < ctl.x + ctl.w && app.y > ctl.y && app.y + app.h < ctl.y + ctl.h, "each app is inside Controls");
  assert.ok(con.y + con.h < ctl.y && ctl.y + ctl.h < host.y, "Consumer, Controls, Hosting: in that order down the page");
  assert.ok(!/#8d3a2c/.test(s), "no gate shape (Brick): this is the setup architecture, the actors are looked at in the larger picture");
  const arrows = ls.filter((l) => !l.dashed), wiring = ls.filter((l) => l.dashed);
  for (const l of arrows) assert.ok(l.x1 === l.x2 && l.y2 < l.y1, "every arrow points upward");
  assert.equal(arrows.length, 3, "three enabling arrows, all from Hosting");
  assert.equal(wiring.length, 1, "one wiring line");
  assert.ok(Math.abs(wiring[0].x1 - (con.x + con.w / 2)) <= 0.5 && Math.abs(wiring[0].y1 - (con.y + con.h)) <= 0.5 && Math.abs(wiring[0].y2 - ctl.y) <= 0.5, "wiring: a dashed line between Consumer and Controls");
  assert.ok(!/<line[^>]*stroke-dasharray[^>]*marker-end/.test(s), "and without an arrowhead");
  for (const app of a) {
    const within = (l) => l.x1 > app.x && l.x1 < app.x + app.w;
    const mech = arrows.filter((l) => within(l) && Math.abs(l.y1 - host.y) <= 0.5);
    assert.equal(mech.length, 1, "Hosting enables the app"); near(assert, mech[0].x1, app.x + app.w / 2, "entering the actor at its centre"); near(assert, mech[0].y2, app.y + app.h, "arriving at the app's bottom edge");
    assert.equal(arrows.filter((l) => within(l) && Math.abs(l.y1 - app.y) <= 0.5).length, 0, "no arrow from an actor to the Consumer");
  }
  assert.equal(rs.length, 6, "Consumer, Controls, three apps, Hosting");
  assert.ok(!ts.some((x) => x.s === "PRINCIPLE" || x.s === "No act belongs to two apps"), "the principle is a requirement of the record (T2094), not a drawn band");
}
