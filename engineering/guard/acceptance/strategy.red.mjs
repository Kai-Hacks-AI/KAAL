// Guard RED Cases (guard/T1921 and guard/T1922): the package carries a STRATEGY.md in the shared shape (Promise, Strategies,
// Never), and it names no consumer, states no plan and says in Never what Guard does not do. Static: the Cases read the package's sources.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const PACKAGE = fileURLToPath(new URL("../../../packages/kaal-guard/", import.meta.url));
const HEADINGS = ["Promise", "Strategies", "Never"];
const text = () => {
  assert.ok(existsSync(`${PACKAGE}STRATEGY.md`), "the package has no STRATEGY.md");
  return readFileSync(`${PACKAGE}STRATEGY.md`, "utf8");
};

const STEPS = ["Development", "Integration", "Promotion", "Publishing", "Operations"];
const section = (body, name) => (body.split(new RegExp(`^## ${name}$`, "m"))[1] ?? "").split(/^## /m)[0].trim();

describe("guard/T1921: the strategy is carried in the shared shape", () => {
  it("RED until the DO: STRATEGY.md is in the package and its files, owner guard, Promise, Strategies and Never in order, a one-sentence promise", () => {
    const body = text();
    const fm = /^---\n([\s\S]*?)\n---\n/.exec(body);
    assert.ok(fm, "STRATEGY.md has no frontmatter");
    assert.deepEqual(fm[1].split("\n").map((l) => l.trim()).filter(Boolean), ["owner: guard"]);
    const heads = [...body.slice(fm[0].length).matchAll(/^#{1,6} (.+)$/gm)].map((m) => m[0]);
    assert.deepEqual(heads.slice(1), HEADINGS.map((h) => `## ${h}`));
    const promise = section(body, "Promise");
    assert.ok(promise.length > 0 && promise.length <= 200, "the promise is not one to 200 characters");
    assert.equal((promise.match(/[.!?](\s|$)/g) ?? []).length, 1, "the promise is not one sentence");
    const bullets = section(body, "Strategies").split("\n").filter((l) => /^\s*[-*] /.test(l)).map((l) => l.replace(/^\s*[-*] /, "").trim());
    assert.deepEqual(STEPS.map((step) => bullets.findIndex((b) => b.startsWith(step))).every((i) => i >= 0), true, "Strategies does not name every flow step");
    const order = STEPS.map((step) => bullets.findIndex((b) => b.startsWith(step)));
    assert.deepEqual(order, [...order].sort((x, y) => x - y), "the flow steps are not left to right");
    assert.ok(JSON.parse(readFileSync(`${PACKAGE}package.json`, "utf8")).files.includes("STRATEGY.md"), "package.json files does not ship STRATEGY.md");
  });
});

describe("guard/T1922: the strategy states the boundary", () => {
  it("RED until the DO: it names no consumer and no plan, and Never says Guard does not judge, hold an allowance or act, nor consult GitHub for a repository fact", () => {
    const body = text();
    assert.doesNotMatch(body, /\bKAAL\b|Kai-Hacks-AI/, "STRATEGY.md names a particular consumer");
    assert.doesNotMatch(body, /\b\d{4}-\d{2}-\d{2}\b|\bTODO\b|\b(will|planned|roadmap|upcoming|next)\b/i, "STRATEGY.md states a date or a plan");
    const never = section(body, "Never");
    assert.match(never, /GitHub/);
    assert.match(never, /judge/i);
    assert.match(never, /allowance/i);
    assert.match(never, /\bact\b/i);
  });
});
