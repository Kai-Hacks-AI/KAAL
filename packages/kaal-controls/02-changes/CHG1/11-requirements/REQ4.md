---
id: REQ4
guid: fa9ef9b3-ff0c-476a-9868-9956ab2a5946
---

The result and the exit code are the SHARES contract's, built and mapped by the SHARES library: CONTROLS defines no envelope, vocabulary or exit-code mapping of its own and restates none. CONTROLS supplies its evidence outcome (`PASS`, `FAIL` or `UNKNOWN`) and, per required Case, what was found, which travels unchanged in the opaque `detail` object (`detail.cases`). A wrong command or an unreadable rule is an execution problem as SHARES defines it, never an evidence outcome.

**Verified by:** the result and exit code of the packaged `kaal-controls check` (`test-cases/REQ4-result_contract.test.ts`).
