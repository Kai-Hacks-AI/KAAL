// engineering/CHG70: one function that gives every finding of the workflow judge to exactly one of two scopes, so the live check of the workflow standard (STD1) can be two Cases that together lose nothing.
//   capability  = a finding about a capability: it names a `capability`, or it is about the wired workflow of a capability the judge lists (kaal-<name>.yml).
//   engineering = everything else, Engineering's own workflows and anything that cannot be attributed to a capability. The strict scope is the default, so a finding is never dropped.
// Interim consumer logic of Engineering: a capability function of CONTROLS takes over the judgement later.
export type Finding = { verdict?: string; capability?: string; workflow?: string; item?: number | null; rule?: string };
export type JudgeResult = { capabilities?: { capability?: string }[]; findings?: Finding[] };
export type Scope = "capability" | "engineering";

export const scopeOf = (finding: Finding, result: JudgeResult): Scope => {
  if (finding.capability) return "capability";
  const wired = new Set((result.capabilities ?? []).map((c) => (c.capability ? c.capability + ".yml" : "")).filter(Boolean));
  if (finding.workflow && wired.has(finding.workflow)) return "capability";
  return "engineering";
};

// PASS when no finding of the scope is anything but PASS (UNKNOWN is not PASS), FAIL otherwise.
export const verdictOf = (scope: Scope, findings: Finding[], result: JudgeResult): "PASS" | "FAIL" =>
  findings.filter((f) => scopeOf(f, result) === scope).every((f) => f.verdict === "PASS") ? "PASS" : "FAIL";

export const describe = (scope: Scope, findings: Finding[], result: JudgeResult): string[] =>
  findings.filter((f) => scopeOf(f, result) === scope && f.verdict !== "PASS").map((f) => f.verdict + " " + (f.workflow ?? f.capability ?? "repository") + " " + (f.item ?? f.rule ?? ""));
