// Fixed judges in the answer shapes of Controls' pure functions, for guard/T1925 and guard/T1926. They answer from their input.
export const mergeRoute = (input) => (input.complete !== true ? { verdict: "UNKNOWN", allowed: [], findings: ["facts incomplete"] } : input.kind === "Hotfix" ? { verdict: "PASS", allowed: ["hotfix", "auto-merge"], findings: [] } : { verdict: "FAIL", allowed: [], findings: ["direct-merge-not-allowed"] });
export const allowedRed = (input) => ({ verdict: "PASS", plain: "allowed red is recorded", held: input.held === true, findings: [] });
export const notAFunction = 42;
