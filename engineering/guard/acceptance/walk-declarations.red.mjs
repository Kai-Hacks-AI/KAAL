// Guard RED Cases (guard/T1914 to guard/T1917): the declaration walk and `ask`. The Cases write a small repository in a
// temporary directory, with a judge as a plain module that reads its answer from a file, and run Guard's own scripts. RED until the DO writes them.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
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
  writeFileSync(join(dir, "judge.mjs"), `import { readFileSync } from "node:fs";\nexport const judge = () => JSON.parse(readFileSync(new URL("answer.json", import.meta.url), "utf8"));\n`);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}
const decl = (extra = {}) => JSON.stringify({ guards: [{ action: "merge", routes: ["auto-merge", "hotfix"], judge: { module: "judge.mjs" }, ...extra }] });
const facts = { complete: true, type: "Plan" };

describe("guard/T1914: the declaration walk", () => {
  it("finds the nearest guard.json from a target, reading only that declaration", () => {
    const dir = repo({ "guard.json": decl({ at: "root" }), "a/guard.json": decl({ at: "a" }), "a/b/file.txt": "x" });
    assert.equal(walk(dir, "a/b/file.txt").declaration.guards[0].at, "a");
  });
  it("answers none for a target with no declaration", () => {
    assert.equal(walk(repo({ "a/file.txt": "x" }), "a/file.txt").declaration, null);
  });
});

describe("guard/T1915: ask", () => {
  it("returns the judge's allowed answer with its route, and never acts", async () => {
    const dir = repo({ "guard.json": decl(), "x/file.txt": "x" });
    assert.deepEqual(await ask({ root: dir, action: "merge", target: "x/file.txt", facts }), { answer: "allowed", route: "auto-merge", reason: "" });
  });
  it("returns held with the judge's reason", async () => {
    const dir = repo({ "guard.json": decl(), "x/file.txt": "x" }, { verdict: "HELD", reason: "auto-merge is off" });
    assert.deepEqual(await ask({ root: dir, action: "merge", target: "x/file.txt", facts }), { answer: "held", route: null, reason: "auto-merge is off" });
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
    const answers = [];
    for (const surface of ["agent", "hook", "ci"]) answers.push((await ask({ root: dir, action: "merge", target: "x/file.txt", facts, surface })).answer);
    assert.deepEqual([...new Set(answers)], ["allowed"]);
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
    writeFileSync(join(dir, "judge.mjs"), `export const judge = (facts, records) => ({ verdict: records["planned-red.json"]?.entries ? "PASS" : "UNKNOWN", route: "auto-merge" });\n`);
    assert.equal((await ask({ root: dir, action: "merge", target: "x/file.txt", facts })).answer, "allowed");
  });
  it("is cannot judge when a referenced record is missing", async () => {
    const dir = repo({ "guard.json": decl({ records: ["planned-red.json"] }), "x/file.txt": "x" });
    assert.equal((await ask({ root: dir, action: "merge", target: "x/file.txt", facts })).answer, "cannot judge");
  });
});
