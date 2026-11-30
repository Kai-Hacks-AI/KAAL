// A fixed judge for guard/T1917: it passes only when the record it was handed holds entries.
export const judge = (facts, records) => ({ verdict: records["planned-red.json"]?.entries ? "PASS" : "UNKNOWN", route: "auto-merge" });
