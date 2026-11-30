// Guard RED Cases (guard/T1921 and guard/T1922): the package carries a STRATEGY.md with the five headings in order,
// and it names no consumer and states what Guard does not do. Static: the Cases read the package's sources.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const PACKAGE = fileURLToPath(new URL("../../../packages/kaal-guard/", import.meta.url));
const HEADINGS = ["Promise", "Who it serves", "What it does not do", "How it grows", "Alignment"];
const text = () => {
  assert.ok(existsSync(`${PACKAGE}STRATEGY.md`), "the package has no STRATEGY.md");
  return readFileSync(`${PACKAGE}STRATEGY.md`, "utf8");
};

describe("guard/T1921: the strategy is carried", () => {
  it("RED until the DO: STRATEGY.md is in the package, in its files, with the five headings in order", () => {
    const body = text();
    const found = [...body.matchAll(/^#{1,3} (.+)$/gm)].map((m) => m[1].replace(/\*/g, "").trim()).filter((h) => HEADINGS.includes(h));
    assert.deepEqual(found, HEADINGS);
    assert.ok(JSON.parse(readFileSync(`${PACKAGE}package.json`, "utf8")).files.includes("STRATEGY.md"), "package.json files does not ship STRATEGY.md");
  });
});

describe("guard/T1922: the strategy states the boundary", () => {
  it("RED until the DO: it names no consumer and says Guard does not judge, hold an allowance or act", () => {
    const body = text();
    assert.doesNotMatch(body, /\bKAAL\b|Kai-Hacks-AI/, "STRATEGY.md names a particular consumer");
    assert.match(body, /does not judge/i);
    assert.match(body, /allowance/i);
    assert.match(body, /does not act|never acts/i);
  });
});
