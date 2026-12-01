// Case architecture/T2095 tests: architecture/F32
import assert from "node:assert/strict";
import { relations } from "./lib.mjs";
export const id = 'architecture/T2095';
export const tests = ['architecture/F32'];
export const title = 'A230 records the ownership of the AID apps (Owner ruling, for now): Controls owns the concept in Controls 0.0.1 with platform-neutral acts, Hosting owns every GitHub mechanic, and no act names a platform object';
export function run() {
  const r = relations(assert);
  assert.deepEqual(r.ownership, { concept: "controls", target: "controls-0.0.1", mechanics: "hosting", status: "for-now" });
  assert.deepEqual(r["actor-strategies"].flatMap((a) => a.acts), ["approve-work", "inspect-work", "dispatch-work"], "the acts are platform-neutral, one per app");
  assert.ok(!r["actor-strategies"].flatMap((a) => a.acts).some((x) => /pull|check|review|merge|github|token/i.test(x)), "no act names a platform object");
  assert.ok(r["actor-strategies"].every((a) => a.owner === undefined), "ownership is stated once for the three apps, not per app: they are one concept with one owner each side");
}
