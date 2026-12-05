---
id: REQ4
guid: fa9ef9b3-ff0c-476a-9868-9956ab2a5946
---

The result is the SHARES result `kaal-shares/result@1`: `tool` is `kaal-controls`, `kind` is `deterministic`, `execution` is `COMPLETED` or `ERROR` (an execution problem, never a finding), `outcome` is `PASS`, `FAIL` or `UNKNOWN`, and `diagnostics` explains an inconclusive outcome. What was found for each required Case travels unchanged in the opaque `detail` object (`detail.cases`), which SHARES never reads. The command builds the result with the SHARES library and takes the exit code from it (0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR). CONTROLS implements no result envelope or exit-code mapping of its own. A wrong command or an unreadable rule is an execution ERROR (exit 3), never an evidence outcome, and FAIL is only a finding.

**Verified by:** the result and exit code of the packaged `kaal-controls check` (`test-cases/REQ4-result_contract.test.ts`).
