// Case architecture/T2072 tests: architecture/F30
import assert from "node:assert/strict";
import { layout, near, STATIONS } from "./lib.mjs";
export const id = 'architecture/T2072';
export const tests = ['architecture/F30'];
export const title = 'the four stations are equal boxes in one row, each app sits in the station column(s) it plays at (Dispatcher and Approver under Promoting, Inspector spanning Integrating and Promoting), none under Developing or Publishing';
export function run() {
  const { by } = layout(assert);
  const st = STATIONS.map(by);
  for (const b of st) { near(assert, b.y, st[0].y, "one row"); near(assert, b.w, st[0].w, "equal width"); near(assert, b.h, st[0].h, "equal height"); }
  for (let i = 1; i < 4; i++) near(assert, st[i].x - (st[i - 1].x + st[i - 1].w), st[1].x - (st[0].x + st[0].w), "equal gaps");
  const [dev, int, pro, pub] = st, d = by("Dispatcher"), i = by("Inspector"), a = by("Approver");
  const inside = (b, col) => b.x >= col.x - 0.5 && b.x + b.w <= col.x + col.w + 0.5;
  assert.ok(inside(d, pro) && inside(a, pro), "Dispatcher and Approver sit inside the Promoting column");
  near(assert, i.x, int.x, "Inspector starts at Integrating"); near(assert, i.x + i.w, pro.x + pro.w, "Inspector ends at Promoting");
  for (const b of [d, i, a]) { assert.ok(b.x >= dev.x + dev.w, "no app under Developing"); assert.ok(b.x + b.w <= pub.x, "no app under Publishing"); }
  assert.ok(d.y > st[0].y + st[0].h && i.y > d.y + d.h && a.y > i.y + i.h, "top to bottom: Dispatcher, Inspector, Approver, below the stations");
}
