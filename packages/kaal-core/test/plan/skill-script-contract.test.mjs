// core/C276 planned outer tests: the Skill script contract. Immutable to DO and CHECK.
// Each title names the contracts it checks (plan/skill-script-contract/*.md). They read the payload
// Definition and call judgeScriptReport with data only. No command is run.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** `kaal-core/skill-script-contract`, or the reason the tests are blocked before any behavioural assertion. */
async function contract() {
  let mod;
  try {
    mod = await import("kaal-core/skill-script-contract");
  } catch (e) {
    assert.fail(`blocked before behavioural assertion: kaal-core exports no ./skill-script-contract (${e.code ?? e.message})`);
  }
  assert.equal(typeof mod.judgeScriptReport, "function", "blocked before behavioural assertion: no judgeScriptReport");
  return mod;
}

const ok = (over = {}) => ({ command: "check-controls", exit: 0, json: false, stdout: "PASS: judged 12 controls, all declared.\nCause: every control carries its fields.\nRecovery: none needed.\n", ...over });
const bad = (verdict, exit, over = {}) => ({
  command: "check-controls",
  exit,
  json: false,
  stdout: `${verdict}: judged 12 controls.\nCause: control CTL9 has no strategy.\nRecovery: add a strategy to CTL9, then run again.\n`,
  ...over,
});
const asJson = (verdict, exit, body = {}) => ({ command: "check-controls", exit, json: true, stdout: JSON.stringify({ verdict, cause: "judged 12 controls", recovery: "none needed", ...body }) });
const rules = (r) => r.findings.map((f) => f.rule).sort();

describe("Skill script contract (core/C276)", () => {
  it("core/T2050 [core/F147, core/A75]: the payload carries a Skill Script Contract Definition typed by KAAL Definition that states the five rules", () => {
    const path = join(root, "payload", "core", "Skill-Script-Contract.md");
    assert.ok(existsSync(path), "blocked before behavioural assertion: payload/core/Skill-Script-Contract.md does not exist");
    const text = readFileSync(path, "utf8");
    assert.match(text, /^---\nname: Skill Script Contract\ntype:\n  name: KAAL Definition\n  id: [0-9a-f]{64}\n---/);
    for (const rule of [/scripts\/<command>\.mjs/, /kebab-case/, /exit.*0.*1.*2|0 for `?PASS/i, /--json/, /Hosting/, /git/]) {
      assert.match(text, rule, `the Definition states ${rule}`);
    }
  });

  it("core/T2051 [core/F148, core/A75]: a conforming run passes in the text and the --json forms, on success and on failure and unknown", async () => {
    const { judgeScriptReport } = await contract();
    for (const run of [ok(), bad("FAIL", 1), bad("UNKNOWN", 2), asJson("PASS", 0), asJson("FAIL", 1), asJson("UNKNOWN", 2)]) {
      const r = judgeScriptReport(run);
      assert.equal(r.verdict, "pass", JSON.stringify(r));
      assert.deepEqual(r.findings, []);
    }
  });

  it("core/T2052 [core/F148, core/A75]: a non-conforming run fails with its rule: name, exit, verdict, shape or verbose", async () => {
    const { judgeScriptReport } = await contract();
    const cases = [
      [ok({ command: "CheckControls" }), ["name"]],
      [ok({ command: "check_controls" }), ["name"]],
      [ok({ exit: 3 }), ["exit"]],
      [bad("FAIL", 0), ["exit"]],
      [ok({ stdout: "MAYBE: judged.\nCause: x.\nRecovery: y.\n" }), ["verdict"]],
      [{ ...asJson("PASS", 0), stdout: JSON.stringify({ verdict: "PASS" }) }, ["shape"]],
      [{ ...asJson("PASS", 0), stdout: `${JSON.stringify({ verdict: "PASS", cause: "a", recovery: "b" })}\n${JSON.stringify({ verdict: "PASS", cause: "a", recovery: "b" })}` }, ["shape"]],
      [bad("FAIL", 1, { stdout: "FAIL: judged 12 controls.\nCause: control CTL9 has no strategy.\n" }), ["verbose"]],
      [bad("FAIL", 1, { stdout: "FAIL\n" }), ["verbose"]],
      [ok({ stdout: "PASS\n" }), ["verbose"]],
    ];
    for (const [run, expected] of cases) {
      const r = judgeScriptReport(run);
      assert.equal(r.verdict, "fail", JSON.stringify(run));
      assert.deepEqual(rules(r), expected, JSON.stringify(run));
    }
  });

  it("core/T2053 [core/F149, core/F150, core/N36, core/A75]: a report the judge cannot read is unknown with the fact named, and the module imports nothing", async () => {
    const { judgeScriptReport } = await contract();
    for (const run of [undefined, null, "PASS", 7, { command: "check", exit: 0, json: false, stdout: 5 }, { command: "check", exit: 0, json: true, stdout: "{not json" }]) {
      const r = judgeScriptReport(run);
      assert.equal(r.verdict, "unknown", JSON.stringify(run));
      assert.equal(typeof r.fact, "string");
      assert.ok(r.fact.length > 0);
    }
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    assert.ok(pkg.exports["./skill-script-contract"], "kaal-core exports ./skill-script-contract");
    const src = readFileSync(join(root, "src", "skill-script-contract.ts"), "utf8");
    assert.doesNotMatch(src, /^\s*import\s/m, "the judge imports nothing");
  });
});
