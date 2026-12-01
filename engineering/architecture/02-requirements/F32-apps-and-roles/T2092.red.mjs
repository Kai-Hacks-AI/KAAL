// Case architecture/T2092 tests: architecture/F32
import assert from "node:assert/strict";
import { layout, near } from "./lib.mjs";
export const id = 'architecture/T2092';
export const tests = ['architecture/F32'];
export const title = 'a Controls band spans the three apps above them with one arrow down to each app, and each app has a NEVER box of the same width directly below it joined by one arrow; these six arrows are the only relations';
export function run() {
  const { by, ts, rs, ls } = layout(assert);
  const ctl = by("Controls"), a0 = by("Approver"), a2 = by("Dispatcher");
  near(assert, ctl.x, a0.x, "Controls starts with the first app"); near(assert, ctl.x + ctl.w, a2.x + a2.w, "and ends with the last"); assert.ok(ctl.y + ctl.h < a0.y, "above the apps");
  const NEVER = { Approver: "raises or merges", Inspector: "approves", Dispatcher: "approves or signs" };
  for (const [app, text] of Object.entries(NEVER)) {
    const a = by(app), n = by(text);
    near(assert, n.x, a.x, `${app}'s NEVER box is aligned`); near(assert, n.w, a.w, "and as wide"); assert.ok(n.y > a.y + a.h, "below the app");
    const all = ls.filter((q) => Math.abs(q.x1 - (a.x + a.w / 2)) <= 0.5), go = all.find((q) => Math.abs(q.y1 - (ctl.y + ctl.h)) <= 0.5), l = all.filter((q) => q !== go);
    assert.equal(all.length, 2, `two arrows meet ${app}`); assert.ok(go && !go.dashed, `go arrow from Controls to ${app}`); near(assert, go.y2, a.y, "arrives on the app's top edge");
    assert.equal(l.length, 1); assert.ok(!l[0].dashed);
    near(assert, l[0].x2, l[0].x1, "vertical"); near(assert, l[0].y1, a.y + a.h, "leaves the app's bottom edge"); near(assert, l[0].y2, n.y, "arrives on the NEVER box's top edge");
  }
  assert.equal(ls.length, 6, "no other relation: the apps are independent of each other");
  assert.equal(ts.filter((x) => x.s === "NEVER").length, 3);
  assert.equal(rs.length, 7);
}
