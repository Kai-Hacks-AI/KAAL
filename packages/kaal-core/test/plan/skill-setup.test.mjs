// core/C326 planned outer tests: the Skill setup contract. Immutable to DO and CHECK.
// Core owns the contract and a reference fixture; judging belongs to Controls, observation to Testing.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DEF = join(root, "payload/core/Skill-Setup.md");
const FIX = join(root, "test/fixtures/skill-setup");
const definition = () => { assert.ok(existsSync(DEF), "payload/core/Skill-Setup.md is not delivered yet (RED until the DO)"); return readFileSync(DEF, "utf8"); };
const fixture = (name) => { const p = join(FIX, name); assert.ok(existsSync(p), `fixture ${name} is not delivered yet (RED until the DO)`); return p; };
const run = (pkg, cwd, args = ["skill", "install", "--json"]) => spawnSync(process.execPath, [join(pkg, "bin/cli.mjs"), ...args], { cwd, encoding: "utf8" });
const scratch = () => mkdtempSync(join(tmpdir(), "kaal-skill-setup-"));

describe("Skill setup (core/C326)", () => {
  it("core/T2259 [core/F158, core/F159, core/F160, core/A80]: the Definition states the shape, the README and AGENTS.md duty, the ownership split and the evidence record, and CASE names it", () => {
    const text = definition();
    for (const must of ["skill install", "on purpose", "Installation Contract", "Skill Script Contract", "postinstall", "README", "AGENTS.md", "Controls", "Testing", "Engineering", "Guard", "evidence"]) assert.ok(text.includes(must), `the Definition states ${must}`);
    const kase = readFileSync(join(root, "payload/core/CASE.md"), "utf8");
    assert.ok(/Skill[- ]Setup/.test(kase), "CASE names it");
  });

  it("core/T2260 [core/F160, core/A80]: a declared command is not an observed installation: a fixture that declares skill install but fails is a failed invocation, and the Definition says a declaration never establishes behaviour", () => {
    const text = definition();
    assert.ok(/declar/i.test(text) && /observed/i.test(text) && /never/i.test(text), "the Definition separates declared from observed");
    const pkg = fixture("declares-but-fails");
    const manifest = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8"));
    assert.ok(manifest.bin, "the fixture declares a command");
    const dir = scratch();
    try {
      const r = run(pkg, dir);
      assert.notEqual(r.status, 0, "the declared subcommand fails when run");
      assert.ok([1, 2].includes(r.status), "and fails by the Skill Script Contract's exit codes");
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it("core/T2261 [core/F158, core/F160, core/A80]: actual invocation installs the Skill with exit 0 and one JSON report, a second run changes nothing, and a modified file is kept and reported", () => {
    const pkg = fixture("conforming");
    const dir = scratch();
    try {
      const first = run(pkg, dir);
      assert.equal(first.status, 0, first.stderr);
      const report = JSON.parse(first.stdout);
      assert.ok(report && typeof report === "object" && report.verdict === "PASS", "one JSON object with a verdict");
      const skill = join(dir, ".claude/skills/fixture/SKILL.md");
      assert.ok(existsSync(skill), "the Skill is installed where agents discover it");
      const bytes = readFileSync(skill);
      const second = run(pkg, dir);
      assert.equal(second.status, 0);
      assert.deepEqual(readFileSync(skill), bytes, "a second run changes nothing");
      writeFileSync(skill, "modified by the consumer\n");
      const third = run(pkg, dir);
      assert.equal(readFileSync(skill, "utf8"), "modified by the consumer\n", "a modified file is kept");
      assert.ok(/modified|kept/i.test(third.stdout), "and reported");
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it("core/T2262 [core/F159, core/F160, core/N37, core/A80]: with no run evidence behavioural conformance is UNKNOWN, never PASS; the duties checkable from texts and manifest alone are the same under two package names", () => {
    const text = definition();
    assert.ok(/UNKNOWN/.test(text) && /never PASS/i.test(text), "missing run evidence is UNKNOWN, never PASS");
    const names = ["conforming", "conforming-renamed"];
    const seen = names.map((n) => {
      const pkg = fixture(n);
      const manifest = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8"));
      const scripts = manifest.scripts ?? {};
      const lifecycle = ["install", "postinstall", "prepare"].some((s) => /skill install/.test(scripts[s] ?? ""));
      const readme = /skill install/.test(readFileSync(join(pkg, "README.md"), "utf8"));
      const agents = /skill install/.test(readFileSync(join(pkg, "AGENTS.md"), "utf8"));
      return { lifecycle, readme, agents };
    });
    assert.deepEqual(seen[0], seen[1], "the same shape gives the same result under two names");
    assert.deepEqual(seen[0], { lifecycle: false, readme: true, agents: true });
  });
});
