---
id: REQ10
guid: 00c2ded3-731a-4e50-aa24-a3c55628d9ac
---

A Case sits beside its targets. A requirement Case lives in the same folder as every requirement it verifies, not in a shared `test-cases/` folder, and its fixtures sit beside it. Moving a Case changes neither its id nor its guid.

**Verified by:** P10 on this package, which finds every requirement Case in the same folder as every requirement it verifies, not just one of them.
