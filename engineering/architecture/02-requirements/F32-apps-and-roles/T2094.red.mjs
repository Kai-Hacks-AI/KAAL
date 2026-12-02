// Case architecture/T2094 tests: architecture/F32
import assert from "node:assert/strict";
import { relations, layout } from "./lib.mjs";
export const id = 'architecture/T2094';
export const tests = ['architecture/F32'];
export const title = 'no act belongs to two apps: every act named in A230 belongs to exactly one app, and the three drawn app boxes are pairwise disjoint and draw distinct acts';
export function run() {
  const r = relations(assert);
  const owners = new Map();
  for (const a of r["actor-strategies"]) { assert.ok(a.acts.length > 0, `${a.strategy} has a job`); for (const act of a.acts) { assert.ok(!owners.has(act), `${act} belongs to ${owners.get(act)} and ${a.app}`); owners.set(act, a.app); } }
  assert.equal(owners.size, r["actor-strategies"].flatMap((a) => a.acts).length, "every act has exactly one owner");
  const { by, ts } = layout(assert);
  const b = ["Approve Work", "Inspect Work", "Dispatch Work"].map(by);
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(b[i].x + b[i].w < b[j].x || b[j].x + b[j].w < b[i].x, "app boxes do not overlap");
  const acts = ["approves work", "inspects work", "dispatches work"];
  assert.equal(new Set(acts).size, 3); for (const t of acts) assert.equal(ts.filter((x) => x.s === t).length, 1, `${t} is drawn once`);
}
