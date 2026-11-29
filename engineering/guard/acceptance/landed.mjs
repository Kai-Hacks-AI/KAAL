// Whether a swap has landed (guard/C213, guard/T1848), judged on the evidence of its WIRE and not on identity coverage alone:
// the successor carries every pinned identity line, and the legacy workflow is either absent, or carries none of them and is
// marked `(legacy`, as the swap WIRE leaves it (release/C168). It only classifies: retiring a legacy workflow is its own WIRE and
// Owner decision. Both files missing throws, never skips.
const trimmed = (text) => text.split(/\r?\n/).map((l) => l.trim());

export function landed({ legacy, successor, identity }) {
  if (legacy == null && successor == null) throw new Error("the legacy workflow and its successor are neither installed");
  if (successor == null) return { landed: false, reason: "identity-missing" };
  const have = new Set(trimmed(successor));
  if (!identity.every((l) => have.has(l))) return { landed: false, reason: "identity-missing" };
  if (legacy == null) return { landed: true, reason: "legacy-absent" };
  const old = trimmed(legacy);
  if (identity.some((l) => old.includes(l))) return { landed: false, reason: "legacy-still-required" };
  if (!old.some((l) => /^name:.*\(legacy/.test(l))) return { landed: false, reason: "legacy-not-marked" };
  return { landed: true, reason: "marked-legacy" };
}
