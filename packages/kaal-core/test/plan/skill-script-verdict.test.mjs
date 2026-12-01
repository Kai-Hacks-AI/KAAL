// core/C292 planned outer test: a report that states no verdict is never a pass. Immutable to DO and CHECK.
// It calls judgeScriptReport with data only. No command is run.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

/** `kaal-core/skill-script-contract`, or the reason the test is blocked before any behavioural assertion. */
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

const noVerdictJson = JSON.stringify({ verdict: "", cause: "judged 12 controls", recovery: "none needed" });

describe("Skill script verdict (core/C292)", () => {
  it("core/T2099 [core/F151, core/A76]: a report that states no verdict is fail with the rule verdict and never pass", async () => {
    const { judgeScriptReport } = await contract();
    const runs = [
      { json: false, stdout: "" },
      { json: false, stdout: "\n  \n" },
      { json: false, stdout: "12 controls judged.\nCause: all declared.\nRecovery: none.\n" },
      { json: false, stdout: ": judged.\nCause: x.\nRecovery: y.\n" },
      { json: true, stdout: noVerdictJson },
    ];
    for (const run of runs) {
      for (const exit of [0, 1, 2]) {
        const r = judgeScriptReport({ command: "check-controls", exit, ...run });
        assert.equal(r.verdict, "fail", `${JSON.stringify(run)} with exit ${exit}: ${JSON.stringify(r)}`);
        assert.ok(r.findings.some((f) => f.rule === "verdict"), `${JSON.stringify(run)} with exit ${exit} names no verdict finding: ${JSON.stringify(r)}`);
      }
    }
  });
});
