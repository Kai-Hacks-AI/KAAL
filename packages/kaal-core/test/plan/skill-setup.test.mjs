// core/C326 planned outer tests: the Skill setup contract. Immutable to DO and CHECK.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DEF = join(root, "payload/core/Skill-Setup.md");
const FIX = join(root, "test/fixtures/skill-setup");
const definition = () => { assert.ok(existsSync(DEF), "payload/core/Skill-Setup.md is not delivered yet (RED until the DO)"); return readFileSync(DEF, "utf8"); };
const fixture = (n) => { const p = join(FIX, n); assert.ok(existsSync(p), `fixture ${n} is not delivered yet (RED until the DO)`); return p; };
const judge = async () => {
  const p = join(root, "dist/skill-setup.js");
  assert.ok(existsSync(p), "dist/skill-setup.js is not built yet (RED until the DO)");
  return (await import(pathToFileURL(p).href)).judgeSkillSetup;
};
const run = (pkg, cwd) => spawnSync(process.execPath, [join(pkg, "bin/cli.mjs"), "skill", "install", "--json"], { cwd, encoding: "utf8" });
const scratch = () => mkdtempSync(join(tmpdir(), "kaal-skill-setup-"));
const CMD = "npx @kaihacksai/kaal-x skill install";
const TEXT = `Run \`${CMD}\`. The Skill is not installed until you run it.\n`;
const facts = (over = {}) => ({ manifest: { name: "@kaihacksai/kaal-x", bin: { "kaal-x": "b" }, scripts: {} }, readme: TEXT, agents: TEXT, ...over });
const rules = (r) => r.findings.map((f) => f.rule);
const GOOD = { exit: 0, report: { verdict: "PASS" }, secondRunChanged: false, modifiedKept: true, modifiedReported: true };

describe("Skill setup (core/C326)", () => {
  it("core/T2259 [core/F158, core/F159, core/F160, core/A80]: the Definition states the shape, the README and AGENTS.md duty, declared versus observed and the evidence record, and CASE names it", () => {
    const text = definition();
    for (const must of ["skill install", "on purpose", "Installation Contract", "Skill Script Contract", "postinstall", "README", "AGENTS.md", "declared", "observed", "evidence"]) assert.ok(text.includes(must), `the Definition states ${must}`);
    assert.ok(/Skill[- ]Setup/.test(readFileSync(join(root, "payload/core/CASE.md"), "utf8")), "CASE names it");
  });

  it("core/T2260 [core/F158, core/F159, core/F160, core/A80]: the judge finds lifecycle, command, readme and agents from the manifest and texts alone, and a declaration alone never gives behavioural PASS", async () => {
    const j = await judge();
    for (const s of ["install", "postinstall", "prepare"]) assert.ok(rules(j(facts({ manifest: { name: "p", bin: { x: "b" }, scripts: { [s]: "x skill install" } } }))).includes("lifecycle"), s);
    assert.ok(rules(j(facts({ manifest: { name: "p", scripts: {} } }))).includes("command"));
    assert.ok(rules(j(facts({ readme: "none\n" }))).includes("readme"));
    assert.ok(rules(j(facts({ agents: `Run \`${CMD}\`.\n` }))).includes("agents"), "the not-installed-until-run statement is required");
    const declared = j(facts());
    assert.notEqual(declared.verdict, "PASS", "a declared command with no run evidence is not PASS");
    assert.equal(declared.verdict, "UNKNOWN");
  });

  it("core/T2261 [core/F158, core/F160, core/A80]: actual invocation installs the Skill with exit 0 and one JSON report, a second run changes nothing, a modified file is kept and reported, and the judge passes that evidence; a declared command that fails when run is FAIL on the run rule", async () => {
    const j = await judge();
    const pkg = fixture("conforming");
    const dir = scratch();
    try {
      const first = run(pkg, dir);
      assert.equal(first.status, 0, first.stderr);
      assert.equal(JSON.parse(first.stdout).verdict, "PASS");
      const skill = join(dir, ".claude/skills/fixture/SKILL.md");
      assert.ok(existsSync(skill), "the Skill is installed where agents discover it");
      const bytes = readFileSync(skill);
      const second = run(pkg, dir);
      const unchanged = second.status === 0 && readFileSync(skill).equals(bytes);
      writeFileSync(skill, "modified by the consumer\n");
      const third = run(pkg, dir);
      const kept = readFileSync(skill, "utf8") === "modified by the consumer\n";
      const evidence = { exit: first.status, report: JSON.parse(first.stdout), secondRunChanged: !unchanged, modifiedKept: kept, modifiedReported: /modified|kept/i.test(third.stdout) };
      assert.equal(j(facts({ run: evidence })).verdict, "PASS", "observed evidence of a conforming run passes");
    } finally { rmSync(dir, { recursive: true, force: true }); }
    const bad = fixture("declares-but-fails");
    const d2 = scratch();
    try {
      const r = run(bad, d2);
      assert.notEqual(r.status, 0);
      const res = j(facts({ run: { exit: r.status, report: null, secondRunChanged: false, modifiedKept: true, modifiedReported: true } }));
      assert.equal(res.verdict, "FAIL");
      assert.ok(rules(res).includes("run"));
    } finally { rmSync(d2, { recursive: true, force: true }); }
  });

  it("core/T2262 [core/F160, core/N37, core/A80]: any evidence not supplied is UNKNOWN, never PASS, and the verdict is the same for two packages of different names with the same shape", async () => {
    const j = await judge();
    for (const missing of ["manifest", "readme", "agents"]) { const f = facts({ run: GOOD }); delete f[missing]; assert.equal(j(f).verdict, "UNKNOWN", `${missing} not supplied is UNKNOWN`); }
    for (const part of ["secondRunChanged", "modifiedKept", "modifiedReported"]) { const r = { ...GOOD }; delete r[part]; assert.equal(j(facts({ run: r })).verdict, "UNKNOWN", `${part} not supplied is UNKNOWN`); }
    const other = facts({ manifest: { name: "@kaihacksai/kaal-y", bin: { "kaal-y": "b" }, scripts: {} }, readme: TEXT.replace("kaal-x", "kaal-y"), agents: TEXT.replace("kaal-x", "kaal-y"), run: GOOD });
    assert.equal(j(facts({ run: GOOD })).verdict, j(other).verdict);
  });
});
