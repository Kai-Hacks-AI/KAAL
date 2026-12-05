---
id: REQ8
guid: 8ab3db89-5622-4693-b264-a8b9d92e0c76
---

Mixed safeguard outcomes are aggregated without losing UNKNOWN or a failed execution. Each safeguard has one status: PASS, FAIL, UNKNOWN or failed (it could not be executed). The result's `outcome` is FAIL if any safeguard is FAIL, otherwise UNKNOWN if any is UNKNOWN or failed, otherwise PASS. Nothing is dropped by that precedence: `detail` lists every safeguard with its own status and carries a count per status, and `diagnostics` names every UNKNOWN or failed safeguard, even when the outcome is FAIL. A failed or UNKNOWN safeguard is never counted as PASS and is never reported as FAIL.

**Verified by:** a tree with a PASS, a FAIL, an UNKNOWN and a failed-to-execute safeguard: the outcome is FAIL, `detail` shows all four statuses and counts, and `diagnostics` names the UNKNOWN and the failed one; the same tree without the FAIL gives UNKNOWN, and one with only PASS and a failed safeguard gives UNKNOWN, never PASS.
