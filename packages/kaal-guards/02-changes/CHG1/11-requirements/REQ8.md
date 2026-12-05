---
id: REQ8
guid: 8ab3db89-5622-4693-b264-a8b9d92e0c76
---

Mixed safeguard outcomes are aggregated without losing UNKNOWN or an execution ERROR, using only the contract's words. The result's evidence outcome comes from the deterministic safeguards: FAIL if any is FAIL, otherwise UNKNOWN if any is UNKNOWN or in ERROR or if there is no deterministic safeguard, otherwise PASS. A judgement safeguard that did not complete also keeps the outcome from being PASS. Nothing is dropped by that precedence: `detail` lists every safeguard with its own status and carries a count per status, and `diagnostics` names every UNKNOWN or ERROR safeguard, even when the outcome is FAIL. An UNKNOWN, ERROR or completed-judgement safeguard is never counted as PASS, and an UNKNOWN or ERROR one is never reported as FAIL.

**Verified by:** a tree with a PASS, a FAIL, an UNKNOWN and an ERROR safeguard: the outcome is FAIL, `detail` shows all four statuses and counts, and `diagnostics` names the UNKNOWN and the ERROR one; the same tree without the FAIL gives UNKNOWN, one with only PASS and an ERROR safeguard gives UNKNOWN, and one with a PASS and a completed judgement gives PASS with the judgement counted under its own word.
