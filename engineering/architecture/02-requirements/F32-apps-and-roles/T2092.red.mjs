// Case architecture/T2092 tests: architecture/F32
import assert from "node:assert/strict";
import { layout, near } from "./lib.mjs";
export const id = 'architecture/T2092';
export const tests = ['architecture/F32'];
export const title = 'the layers read top to bottom: Consumer, then Controls holding the three apps inside it (Controls own the apps), then Hosting; one arrow from Consumer into Controls and one from each app to Hosting, no relation between apps, and no principle band is drawn';
export function run() {
  const { by, ls, rs, ts } = layout(assert);
  const con = by("Consumer"), ctl = by("Controls"), host = by("Hosting"), a = ["Approver", "Inspector", "Dispatcher"].map(by);
  for (const band of [con, ctl, host]) { near(assert, band.x, con.x, "bands share a left edge"); near(assert, band.w, con.w, "and a width"); }
  for (const app of a) assert.ok(app.x > ctl.x && app.x + app.w < ctl.x + ctl.w && app.y > ctl.y && app.y + app.h < ctl.y + ctl.h, "each app is inside Controls");
  assert.ok(con.y + con.h < ctl.y && ctl.y + ctl.h < host.y, "Consumer, Controls, Hosting: in that order down the page");
  const vert = (x) => ls.filter((q) => Math.abs(q.x1 - x) <= 0.5);
  const into = vert(ctl.x + ctl.w / 2).find((q) => Math.abs(q.y1 - (con.y + con.h)) <= 0.5);
  assert.ok(into && !into.dashed, "arrow from Consumer into Controls"); near(assert, into.y2, ctl.y, "arriving on the Controls band's top edge");
  for (const app of a) {
    const use = vert(app.x + app.w / 2).find((q) => Math.abs(q.y1 - (app.y + app.h)) <= 0.5);
    assert.ok(use && !use.dashed, "mechanics arrow to Hosting"); near(assert, use.y2, host.y, "onto Hosting's top edge");
  }
  assert.equal(ls.length, 4, "four relations; none between apps");
  assert.equal(rs.length, 6, "Consumer, Controls, three apps, Hosting");
  assert.ok(!ts.some((x) => x.s === "PRINCIPLE" || x.s === "No act belongs to two apps"), "the principle is a requirement of the record (T2094), not a drawn band");
}
