// Case architecture/T2091 tests: architecture/F32
import assert from "node:assert/strict";
import { layout, near } from "./lib.mjs";
export const id = 'architecture/T2091';
export const tests = ['architecture/F32'];
export const title = 'the three app boxes are equal, in one row, evenly spaced, in the order Approve Work, Inspect Work, Dispatch Work';
export function run() {
  const { by } = layout(assert);
  const b = ["Approve Work", "Inspect Work", "Dispatch Work"].map(by);
  for (const x of b) { near(assert, x.y, b[0].y, "one row"); near(assert, x.w, b[0].w, "equal width"); near(assert, x.h, b[0].h, "equal height"); }
  assert.ok(b[0].x < b[1].x && b[1].x < b[2].x, "mnemonic order, left to right");
  near(assert, b[1].x - (b[0].x + b[0].w), b[2].x - (b[1].x + b[1].w), "equal gaps");
}
