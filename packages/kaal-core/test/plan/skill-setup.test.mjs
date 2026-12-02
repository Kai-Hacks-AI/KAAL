// core/C326 planned outer tests: the Skill setup expectation. Immutable to DO and CHECK.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const judge = async () => {
  const p = join(root, "dist/skill-setup.js");
  assert.ok(existsSync(p), "dist/skill-setup.js is not built yet (RED until the DO)");
  return (await import(pathToFileURL(p).href)).judgeSkillSetup;
};
const CMD = "npx @kaihacksai/kaal-x skill install";
const TEXT = `Run \`${CMD}\`. The Skill is not installed until you run it.\n`;
const facts = (over = {}) => ({
  manifest: { name: "@kaihacksai/kaal-x", bin: { "kaal-x": "bin/x.mjs" }, scripts: { test: "node --test" } },
  readme: TEXT,
  agents: TEXT,
  ...over,
});
const rules = (r) => r.findings.map((f) => f.rule);

describe("Skill setup (core/C326)", () => {
  it("core/T2259 [core/F158, core/A80]: the Definition states the shape and CASE names it", () => {
    const p = join(root, "payload/core/Skill-Setup.md");
    assert.ok(existsSync(p), "payload/core/Skill-Setup.md is not delivered yet");
    const text = readFileSync(p, "utf8");
    for (const must of ["skill install", "on purpose", "Installation Contract", "Skill Script Contract", "postinstall"]) assert.ok(text.includes(must), `the Definition states ${must}`);
    assert.ok(readFileSync(join(root, "payload/core/CASE.md"), "utf8").includes("Skill-Setup") || readFileSync(join(root, "payload/core/CASE.md"), "utf8").includes("Skill Setup"), "CASE names it");
  });

  it("core/T2260 [core/F158, core/A80]: the judge finds lifecycle when an install script runs the setup command, and command when the manifest exposes none", async () => {
    const j = await judge();
    assert.ok(rules(j(facts({ manifest: { name: "@kaihacksai/kaal-x", bin: { x: "b" }, scripts: { postinstall: "kaal-x skill install" } } }))).includes("lifecycle"));
    for (const s of ["install", "prepare"]) assert.ok(rules(j(facts({ manifest: { name: "p", bin: { x: "b" }, scripts: { [s]: "x skill install" } } }))).includes("lifecycle"), s);
    assert.ok(rules(j(facts({ manifest: { name: "p", scripts: {} } }))).includes("command"));
    assert.deepEqual(rules(j(facts())), [], "a conforming package has no findings");
  });

  it("core/T2261 [core/F159, core/A80]: the judge finds readme or agents when either text omits the command or the statement, and passes when both state it", async () => {
    const j = await judge();
    assert.ok(rules(j(facts({ readme: "No setup here.\n" }))).includes("readme"));
    assert.ok(rules(j(facts({ agents: "No setup here.\n" }))).includes("agents"));
    assert.ok(rules(j(facts({ agents: `Run \`${CMD}\`.\n` }))).includes("agents"), "the statement that the Skill is not installed until run is required");
    assert.deepEqual(rules(j(facts())), []);
  });

  it("core/T2262 [core/F160, core/N37, core/A80]: the verdict is the same for packages of different names with the same shape, and a fact not supplied is UNKNOWN, never PASS", async () => {
    const j = await judge();
    const other = facts({ manifest: { name: "@kaihacksai/kaal-y", bin: { "kaal-y": "bin/y.mjs" }, scripts: {} }, readme: TEXT.replace("kaal-x", "kaal-y"), agents: TEXT.replace("kaal-x", "kaal-y") });
    assert.equal(j(facts()).verdict, j(other).verdict, "the same shape gets the same verdict");
    for (const missing of ["manifest", "readme", "agents"]) {
      const f = facts(); delete f[missing];
      assert.equal(j(f).verdict, "unknown", `${missing} not supplied is UNKNOWN`);
    }
  });
});
