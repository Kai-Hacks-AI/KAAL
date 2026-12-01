// Case architecture/T2092 tests: architecture/F32
import assert from "node:assert/strict";
import { layout, near } from "./lib.mjs";
export const id = 'architecture/T2092';
export const tests = ['architecture/F32'];
export const title = 'the layers read top to bottom: Consumer, Controls, the three apps, Hosting, then the principle; each layer feeds the next by arrows (one into Controls, one into each app, one from each app into Hosting) and there is no relation between apps';
export function run() {
  const { by, ls, rs, ts } = layout(assert);
  const con = by("Consumer"), ctl = by("Controls"), host = by("Hosting"), pr = by("No act belongs to two apps"), a = ["Approver", "Inspector", "Dispatcher"].map(by);
  for (const band of [con, ctl, host, pr]) { near(assert, band.x, a[0].x, "band starts with the first app"); near(assert, band.x + band.w, a[2].x + a[2].w, "and ends with the last"); }
  assert.ok(con.y + con.h < ctl.y && ctl.y + ctl.h < a[0].y && a[0].y + a[0].h < host.y && host.y + host.h < pr.y, "Consumer, Controls, apps, Hosting, principle: in that order down the page");
  const vert = (x) => ls.filter((q) => Math.abs(q.x1 - x) <= 0.5);
  const into = vert(ctl.x + ctl.w / 2).find((q) => Math.abs(q.y1 - (con.y + con.h)) <= 0.5);
  assert.ok(into && !into.dashed, "arrow from Consumer into Controls"); near(assert, into.y2, ctl.y, "arriving on the Controls band's top edge");
  for (const app of a) {
    const x = app.x + app.w / 2, l = vert(x);
    const go = l.find((q) => Math.abs(q.y1 - (ctl.y + ctl.h)) <= 0.5), use = l.find((q) => Math.abs(q.y1 - (app.y + app.h)) <= 0.5);
    assert.ok(go && !go.dashed, "go arrow from Controls"); near(assert, go.y2, app.y, "onto the app's top edge");
    assert.ok(use && !use.dashed, "mechanics arrow to Hosting"); near(assert, use.y2, host.y, "onto Hosting's top edge");
  }
  assert.equal(ls.length, 7, "seven relations; none between apps, none from an app to Controls or the Consumer");
  assert.equal(rs.length, 7);
  assert.ok(ts.some((x) => x.s === "PRINCIPLE"));
}
