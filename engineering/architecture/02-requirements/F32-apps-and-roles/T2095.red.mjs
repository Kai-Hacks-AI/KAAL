// Case architecture/T2095 tests: architecture/F32
import assert from "node:assert/strict";
import { relations } from "./lib.mjs";
export const id = 'architecture/T2095';
export const tests = ['architecture/F32'];
export const title = 'A112 records the ownership of the AID apps (Owner ruling, for now): Hosting owns the shared mechanics, Engineering owns the automation, and no app is owned twice';
export function run() {
  const r = relations(assert);
  assert.deepEqual(r.ownership, { mechanics: "hosting", automation: "engineering", status: "for-now" });
  assert.ok(r.apps.every((a) => a.owner === undefined), "ownership is stated once for the three apps, not per app: they are one concept with one owner each side");
}
