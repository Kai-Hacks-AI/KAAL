// Case architecture/T2092 tests: architecture/F32
import assert from "node:assert/strict";
import { layout, near } from "./lib.mjs";
export const id = 'architecture/T2092';
export const tests = ['architecture/F32'];
export const title = 'the lifecycle chips run PLAN, DO, CHECK, RUBICON, ACT across Developing and Integrating with PROMOTION under Promoting, and the hand-offs are arrows from ACT to the Dispatcher, from the Dispatcher to the Inspector and from the Inspector to the Approver';
export function run() {
  const { by, ls, s } = layout(assert);
  const ch = ["PLAN", "DO", "CHECK", "RUBICON", "ACT"].map(by);
  for (let k = 1; k < ch.length; k++) assert.ok(ch[k].x >= ch[k - 1].x + ch[k - 1].w, "chips in lifecycle order, not overlapping");
  const dev = by("Developing"), int = by("Integrating"), pro = by("Promoting");
  assert.ok(ch[0].x >= dev.x - 0.5 && ch[4].x + ch[4].w <= int.x + int.w + 0.5, "the cycle chips span Developing and Integrating only");
  const pc = by("PROMOTION"); near(assert, pc.x, pro.x, "PROMOTION chip starts at Promoting"); near(assert, pc.w, pro.w, "and fills it");
  for (const c of [...ch, pc]) near(assert, c.y, ch[0].y, "one chip row");
  assert.notEqual(ch[3].stroke, ch[0].stroke, "RUBICON is marked apart from the phases");
  const act = ch[4], d = by("Dispatcher"), i = by("Inspector"), a = by("Approver");
  const l1 = ls.find((l) => l.dashed && Math.abs(l.x1 - (act.x + act.w / 2)) <= 0.5);
  assert.ok(l1, "arrow from the ACT chip"); near(assert, l1.y1, act.y + act.h, "leaves the chip's bottom edge");
  near(assert, l1.x2, d.x, "ends on the Dispatcher's left edge"); assert.ok(l1.y2 > d.y && l1.y2 < d.y + d.h);
  const l2 = ls.find((l) => l.x1 === l.x2 && Math.abs(l.y1 - (d.y + d.h)) <= 0.5);
  assert.ok(l2 && l2.dashed, "dashed arrow Dispatcher to Inspector"); near(assert, l2.y2, i.y, "arrives on the Inspector's top edge");
  const l3 = ls.find((l) => l.x1 === l.x2 && Math.abs(l.y1 - (i.y + i.h)) <= 0.5);
  assert.ok(l3 && !l3.dashed, "solid arrow Inspector to Approver"); near(assert, l3.y2, a.y, "arrives on the Approver's top edge");
  for (const l of [l2, l3]) assert.ok(l.x1 >= pro.x && l.x1 <= pro.x + pro.w, "both vertical arrows run inside Promoting");
  assert.equal(ls.length, 3, "three relations, no others");
  assert.ok(!/<(circle|path d="M[^"]*C)/.test(s.replace(/<marker[\s\S]*?<\/marker>/g, "")), "no other shapes");
}
