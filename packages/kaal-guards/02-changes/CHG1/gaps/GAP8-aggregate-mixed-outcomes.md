---
id: GAP8
guid: ced979a8-ae43-4a62-bfa7-da3d6deeb3da
targets: [8ab3db89-5622-4693-b264-a8b9d92e0c76]
---

# GAP8 - mixed safeguard outcomes are aggregated without loss

**Targets:** REQ8

**Current (main):** No `kaal-guards` package exists.

**Target:** Mixed safeguard outcomes are aggregated without losing UNKNOWN or a failed execution. Each deterministic safeguard has one status: PASS, FAIL, UNKNOWN or failed (it could not be executed); each judgement safeguard is `judged` when it completed (REQ2) or failed. The result's `outcome` comes from the deterministic safeguards only: FAIL if any is FAIL, otherwise UNKNOWN if any is UNKNOWN or failed or if there is no deterministic safeguard, otherwise PASS. A failed judgement safeguard also makes the outcome UNKNOWN unless a deterministic safeguard is FAIL. Nothing is dropped by that precedence: `detail` lists every safeguard with its own status and carries a count per status, and `diagnostics` names every UNKNOWN or failed safeguard, even when the outcome is FAIL. A failed, UNKNOWN or judged safeguard is never counted as PASS and a failed or UNKNOWN one is never reported as FAIL.
