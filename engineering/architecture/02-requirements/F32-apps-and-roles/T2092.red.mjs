// Case architecture/T2092 tests: architecture/F32
import assert from "node:assert/strict";
import { layout, near } from "./lib.mjs";
export const id = 'architecture/T2092';
export const tests = ['architecture/F32'];
export const title = 'a Controls band spans the three apps above them with one arrow down to each app, and a PRINCIPLE band below spans them again; these three arrows are the only relations, so the apps are independent of each other';
export function run() {
  const { by, ts, rs, ls } = layout(assert);
  const ctl = by("Controls"), a = ["Approver", "Inspector", "Dispatcher"].map(by), pr = by("No act belongs to two apps");
  for (const band of [ctl, pr]) { near(assert, band.x, a[0].x, "band starts with the first app"); near(assert, band.x + band.w, a[2].x + a[2].w, "and ends with the last"); }
  assert.ok(ctl.y + ctl.h < a[0].y && pr.y > a[0].y + a[0].h, "Controls above the apps, the principle below");
  for (const app of a) {
    const l = ls.filter((q) => Math.abs(q.x1 - (app.x + app.w / 2)) <= 0.5);
    assert.equal(l.length, 1, "one arrow into each app"); assert.ok(!l[0].dashed);
    near(assert, l[0].x2, l[0].x1, "vertical"); near(assert, l[0].y1, ctl.y + ctl.h, "leaves the Controls band's bottom edge"); near(assert, l[0].y2, app.y, "arrives on the app's top edge");
  }
  assert.equal(ls.length, 3, "no relation between apps");
  assert.equal(rs.length, 5);
  assert.ok(ts.some((x) => x.s === "PRINCIPLE"));
}
