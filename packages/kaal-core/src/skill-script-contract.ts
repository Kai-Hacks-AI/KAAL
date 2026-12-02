// Skill script contract (core/C276): the pure judge of one observed run of a Skill's command. The
// Definition payload/core/Skill-Script-Contract.md is the source of the rules; this module states
// each once and names the rule in its finding. It runs no command, reads no file and imports
// nothing (core/N36): the caller runs the command and passes what it observed.

/** One observed run of a command: its name, exit code, whether `--json` was passed, and standard output. */
export interface ScriptReport {
  command: string;
  exit: number;
  json: boolean;
  stdout: string;
}

/** The rule of the Definition a finding names. */
export type ScriptRule = "name" | "exit" | "verdict" | "shape" | "verbose";

export interface ScriptFinding {
  rule: ScriptRule;
  message: string;
}

export type ScriptVerdict =
  | { verdict: "pass"; findings: [] }
  | { verdict: "fail"; findings: ScriptFinding[] }
  | { verdict: "unknown"; fact: string };

const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const EXIT: Record<string, number> = { PASS: 0, FAIL: 1, UNKNOWN: 2 };

/** What the text form must state: the verdict on the first line, then its cause, and a recovery unless it is a pass. */
function readText(stdout: string): { verdict: string; cause: boolean; recovery: boolean } {
  const lines = stdout.split("\n").map((l) => l.trim()).filter((l) => l !== "");
  const first = /^([A-Za-z]+)\b/.exec(lines[0] ?? "")?.[1] ?? "";
  return {
    verdict: first,
    cause: lines.some((l) => /^cause:\s*\S/i.test(l)) || (first === "PASS" && lines.length > 0 && /\S\s+\S/.test(lines[0]!.slice(first.length))),
    recovery: lines.some((l) => /^recovery:\s*\S/i.test(l)),
  };
}

/** Judges one observed run against the five rules. Input it cannot read is `unknown` with the fact named, never a pass. */
export function judgeScriptReport(report: unknown): ScriptVerdict {
  if (typeof report !== "object" || report === null || Array.isArray(report)) return { verdict: "unknown", fact: "the report is not an object" };
  const r = report as Record<string, unknown>;
  if (typeof r.command !== "string") return { verdict: "unknown", fact: "the report names no command" };
  if (typeof r.exit !== "number" || !Number.isInteger(r.exit)) return { verdict: "unknown", fact: "the report has no integer exit code" };
  if (typeof r.json !== "boolean") return { verdict: "unknown", fact: "the report does not say whether --json was passed" };
  if (typeof r.stdout !== "string") return { verdict: "unknown", fact: "the standard output is not a string" };
  const findings: ScriptFinding[] = [];
  if (!KEBAB.test(r.command)) findings.push({ rule: "name", message: `the command ${JSON.stringify(r.command)} is not lowercase kebab-case` });

  let verdict = "";
  let cause = false;
  let recovery = false;
  if (r.json) {
    let body: unknown;
    try {
      body = JSON.parse(r.stdout);
    } catch {
      // Several JSON values, one per line, parse one by one: that is a shape finding, not unreadable output.
      const lines = r.stdout.split("\n").filter((l) => l.trim() !== "");
      const each = lines.length > 1 && lines.every((l) => {
        try {
          JSON.parse(l);
          return true;
        } catch {
          return false;
        }
      });
      if (!each) return { verdict: "unknown", fact: "the --json output does not parse" };
      body = lines;
    }
    const o = typeof body === "object" && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>) : undefined;
    if (o === undefined || typeof o.verdict !== "string" || typeof o.cause !== "string" || typeof o.recovery !== "string") {
      findings.push({ rule: "shape", message: "the --json output is not exactly one object with verdict, cause and recovery" });
    } else {
      verdict = o.verdict;
      cause = o.cause.trim() !== "";
      recovery = o.recovery.trim() !== "";
    }
  } else {
    const t = readText(r.stdout);
    verdict = t.verdict;
    cause = t.cause;
    recovery = t.recovery;
  }

  const known = Object.hasOwn(EXIT, verdict);
  // A report that states no verdict is not a pass (core/C292): the shape finding already covers a --json report without one.
  if (verdict === "" && !findings.some((f) => f.rule === "shape")) findings.push({ rule: "verdict", message: "the report states no verdict: it must state PASS, FAIL or UNKNOWN" });
  else if (verdict !== "" && !known) findings.push({ rule: "verdict", message: `the verdict ${JSON.stringify(verdict)} is not PASS, FAIL or UNKNOWN` });
  if (r.exit !== 0 && r.exit !== 1 && r.exit !== 2) findings.push({ rule: "exit", message: `the exit code ${r.exit} is not 0, 1 or 2` });
  else if (known && EXIT[verdict] !== r.exit) findings.push({ rule: "exit", message: `the exit code ${r.exit} does not match the verdict ${verdict}` });
  if (known && !findings.some((f) => f.rule === "shape")) {
    if (!cause) findings.push({ rule: "verbose", message: `a ${verdict} states no cause` });
    else if (verdict !== "PASS" && !recovery) findings.push({ rule: "verbose", message: `a ${verdict} states no corrective action` });
  }
  return findings.length === 0 ? { verdict: "pass", findings: [] } : { verdict: "fail", findings };
}
