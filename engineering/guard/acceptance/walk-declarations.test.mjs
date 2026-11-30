// Guard Cases (guard/T1914 to guard/T1917): the declaration walk and `ask`. The Cases write a small repository in a
// temporary directory (module paths in a guard.json resolve from its own folder), with a fixed judge module that reads
// its answer from a file, and run Guard's own scripts.
import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

const SCRIPTS = new URL("../../../packages/kaal-guard/skills/kaal-guard/scripts/", import.meta.url);
const { walk } = await import(new URL("walk.mjs", SCRIPTS).href);
const { ask } = await import(new URL("ask.mjs", SCRIPTS).href);
const dirs = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A repository with `files` (path to text) and a judge module that answers `answer`. */
function repo(files, answer = { verdict: "PASS", route: "auto-merge" }) {
  const dir = mkdtempSync(join(tmpdir(), "guard-ask-"));
  dirs.push(dir);
  mkdirSync(join(dir, ".git"));
  writeFileSync(join(dir, "answer.json"), JSON.stringify(answer));
  copyFileSync(new URL("fixtures/ask-judge.mjs", import.meta.url), join(dir, "judge.mjs"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}
const decl = (extra = {}) => JSON.stringify({ guards: [{ action: "merge", routes: ["auto-merge", "hotfix"], judge: { module: "judge.mjs" }, ...extra }] });
const facts = { complete: true, type: "Plan" };

describe("guard/T1914: the declaration walk", () => {
  it("lists the nearest guard.json first and reads only declarations on the way up from the target", () => {
    const dir = repo({ "guard.json": decl({ at: "root" }), "a/guard.json": decl({ at: "a" }), "a/b/file.txt": "x" });
    assert.equal(walk(dir, "a/b/file.txt").declarations[0].guards[0].at, "a");
  });
  it("stacks: every guard.json from the target up to the root applies, nearest first", () => {
    const dir = repo({ "guard.json": decl({ at: "root" }), "a/guard.json": decl({ at: "a" }), "a/b/file.txt": "x" });
    assert.deepEqual(walk(dir, "a/b/file.txt").declarations.map((d) => d.guards[0].at), ["a", "root"]);
  });
  it("answers none for a target with no declaration", () => {
    assert.equal(walk(repo({ "a/file.txt": "x" }), "a/file.txt").declaration, null);
  });
});

describe("guard/T1915: ask", () => {
  it("returns the judge's allowed answer with its route, and never acts", async () => {
    const dir = repo({ "guard.json": decl(), "x/file.txt": "x" });
    assert.deepEqual(await ask({ root: dir, action: "merge", target: "x/file.txt", facts }), { answer: "allowed", route: "auto-merge", routes: ["auto-merge", "hotfix"], reason: "", next: "" });
  });
  it("returns held with the judge's reason and its guidance on what to do next", async () => {
    const dir = repo({ "guard.json": decl(), "x/file.txt": "x" }, { verdict: "HELD", reason: "auto-merge is off", next: "enable auto-merge, or raise it as a hotfix" });
    assert.deepEqual(await ask({ root: dir, action: "merge", target: "x/file.txt", facts }), { answer: "held", route: null, routes: [], reason: "auto-merge is off", next: "enable auto-merge, or raise it as a hotfix" });
  });
  it("fails closed when no route list is declared: cannot judge with guidance, never allowed with no route", async () => {
    const dir = repo({ "guard.json": JSON.stringify({ guards: [{ action: "merge", judge: { module: "judge.mjs" } }] }), "x/file.txt": "x" });
    const result = await ask({ root: dir, action: "merge", target: "x/file.txt", facts });
    assert.equal(result.answer, "cannot judge");
    assert.equal(result.route, null);
    assert.match(result.next, /routes/);
  });
  it("stacks: a nested declaration never bypasses a parent's; the stricter answer wins and the routes are the intersection", async () => {
    // The parent's judge holds; the nested declaration's judge would allow. The answer is held, with the parent's reason and guidance.
    const held = repo({ "guard.json": decl(), "a/guard.json": decl({ judge: { module: "allow.mjs" }, routes: ["auto-merge", "hotfix", "direct"] }), "a/file.txt": "x" }, { verdict: "HELD", reason: "parent holds", next: "ask the parent's owner" });
    copyFileSync(new URL("fixtures/ask-judge-allow.mjs", import.meta.url), join(held, "a", "allow.mjs"));
    const answer = await ask({ root: held, action: "merge", target: "a/file.txt", facts });
    assert.equal(answer.answer, "held");
    assert.equal(answer.reason, "parent holds");
    // Both allow: the routes are the intersection, so a nested declaration cannot widen what its parent permits.
    const both = repo({ "guard.json": decl({ routes: ["auto-merge", "hotfix"] }), "a/guard.json": decl({ judge: { module: "allow.mjs" }, routes: ["hotfix", "direct"] }), "a/file.txt": "x" }, { verdict: "PASS", route: "hotfix" });
    copyFileSync(new URL("fixtures/ask-judge-allow.mjs", import.meta.url), join(both, "a", "allow.mjs"));
    const merged = await ask({ root: both, action: "merge", target: "a/file.txt", facts });
    assert.deepEqual([merged.answer, merged.routes, merged.route], ["allowed", ["hotfix"], "hotfix"]);
    // An empty intersection leaves no usable route: held, never allowed. A route a judge names outside the intersection is held too.
    const empty = repo({ "guard.json": decl({ routes: ["auto-merge"] }), "a/guard.json": decl({ judge: { module: "allow.mjs" }, routes: ["hotfix"] }), "a/file.txt": "x" });
    copyFileSync(new URL("fixtures/ask-judge-allow.mjs", import.meta.url), join(empty, "a", "allow.mjs"));
    const none = await ask({ root: empty, action: "merge", target: "a/file.txt", facts });
    assert.deepEqual([none.answer, none.route, none.routes], ["held", null, []]);
    assert.ok(none.next.length > 0);
    // Cannot judge anywhere in the stack is cannot judge overall.
    const cannot = repo({ "guard.json": decl(), "a/guard.json": JSON.stringify({ guards: [{ action: "merge", routes: ["hotfix"] }] }), "a/file.txt": "x" });
    assert.equal((await ask({ root: cannot, action: "merge", target: "a/file.txt", facts })).answer, "cannot judge");
  });
  it("is cannot judge, never allowed, without a declaration, without a judge, with an incomplete fact set or an UNKNOWN judgment", async () => {
    const some = repo({ "guard.json": decl(), "x/file.txt": "x" });
    const none = repo({ "x/file.txt": "x" });
    const unknown = repo({ "guard.json": decl(), "x/file.txt": "x" }, { verdict: "UNKNOWN" });
    const nojudge = repo({ "guard.json": JSON.stringify({ guards: [{ action: "merge", routes: ["hotfix"] }] }), "x/file.txt": "x" });
    for (const [dir, f] of [[none, facts], [nojudge, facts], [some, { type: "Plan" }], [some, { complete: false, type: "Plan" }], [unknown, facts]]) {
      assert.equal((await ask({ root: dir, action: "merge", target: "x/file.txt", facts: f })).answer, "cannot judge");
    }
  });
});

describe("guard/T1916: one answer on every surface", () => {
  it("gives the same JSON through agent, hook and ci; only the carrier differs", async () => {
    const dir = repo({ "guard.json": decl(), "x/file.txt": "x" });
    const whole = async (surface, root) => {
      const { text, exit, ...rest } = await ask({ root, action: "merge", target: "x/file.txt", facts, surface });
      return rest;
    };
    const held = repo({ "guard.json": decl(), "x/file.txt": "x" }, { verdict: "HELD", reason: "auto-merge is off", next: "enable auto-merge, or raise it as a hotfix" });
    for (const root of [dir, held]) {
      const agent = await whole("agent", root);
      assert.deepEqual(await whole("hook", root), agent);
      assert.deepEqual(await whole("ci", root), agent);
    }
  });
  it("answers loud on ci: the refusal names what was refused, why and the next route, in the same text as the agent surface", async () => {
    const dir = repo({ "guard.json": decl(), "x/file.txt": "x" }, { verdict: "HELD", reason: "auto-merge is off", next: "enable auto-merge, or raise it as a hotfix" });
    const agent = await ask({ root: dir, action: "merge", target: "x/file.txt", facts, surface: "agent" });
    const ci = await ask({ root: dir, action: "merge", target: "x/file.txt", facts, surface: "ci" });
    assert.match(agent.next, /enable auto-merge/);
    assert.equal(ci.next, agent.next);
    assert.match(ci.text, /auto-merge is off/);
    assert.match(ci.text, /enable auto-merge/);
    assert.match(ci.text, /^::error /m);
  });
});

describe("guard/T1917: references", () => {
  it("reads a referenced record and hands it to the judge, and keeps none", async () => {
    const dir = repo({ "guard.json": decl({ records: ["planned-red.json"] }), "planned-red.json": "{\"entries\":[]}", "x/file.txt": "x" });
    copyFileSync(new URL("fixtures/ask-judge-records.mjs", import.meta.url), join(dir, "judge.mjs"));
    assert.equal((await ask({ root: dir, action: "merge", target: "x/file.txt", facts })).answer, "allowed");
  });
  it("is cannot judge, with guidance, when a referenced record is malformed", async () => {
    const dir = repo({ "guard.json": decl({ records: ["planned-red.json"] }), "planned-red.json": "{ not json", "x/file.txt": "x" });
    const result = await ask({ root: dir, action: "merge", target: "x/file.txt", facts });
    assert.equal(result.answer, "cannot judge");
    assert.match(result.reason, /planned-red\.json/);
    assert.ok(result.next.length > 0);
  });
  it("is cannot judge when a referenced record is missing", async () => {
    const dir = repo({ "guard.json": decl({ records: ["planned-red.json"] }), "x/file.txt": "x" });
    assert.equal((await ask({ root: dir, action: "merge", target: "x/file.txt", facts })).answer, "cannot judge");
  });
});
