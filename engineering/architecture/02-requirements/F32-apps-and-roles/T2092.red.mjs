// Case architecture/T2092 tests: architecture/F32
import assert from "node:assert/strict";
import { layout, near } from "./lib.mjs";
export const id = 'architecture/T2092';
export const tests = ['architecture/F32'];
export const title = 'each app has a NEVER box of the same width directly below it, joined by one arrow from the app\'s bottom edge to the NEVER box\'s top edge, and the three arrows are the only relations';
export function run() {
  const { by, ts, rs, ls } = layout(assert);
  const NEVER = { Approver: "raises or merges", Inspector: "approves", Dispatcher: "approves or signs" };
  for (const [app, text] of Object.entries(NEVER)) {
    const a = by(app), n = by(text);
    near(assert, n.x, a.x, `${app}'s NEVER box is aligned`); near(assert, n.w, a.w, "and as wide"); assert.ok(n.y > a.y + a.h, "below the app");
    const l = ls.filter((q) => Math.abs(q.x1 - (a.x + a.w / 2)) <= 0.5);
    assert.equal(l.length, 1, `one arrow for ${app}`); assert.ok(!l[0].dashed);
    near(assert, l[0].x2, l[0].x1, "vertical"); near(assert, l[0].y1, a.y + a.h, "leaves the app's bottom edge"); near(assert, l[0].y2, n.y, "arrives on the NEVER box's top edge");
  }
  assert.equal(ls.length, 3, "no other relation: the apps are independent of each other");
  assert.equal(ts.filter((x) => x.s === "NEVER").length, 3);
  assert.equal(rs.length, 6);
}
