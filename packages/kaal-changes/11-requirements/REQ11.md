---
id: REQ11
guid: 05ec15c1-fadb-4399-9062-4c81082337e0
---

`kaal-changes check [pkg]` reports the facts of [REQ8](REQ8.md) for the package (default: the current directory) as a `kaal-shares/result@1` result with execution COMPLETED, the facts in `detail.facts`, and no verdict of its own: a fact whose `found` differs from `expected` is a fact, never FAIL. Its outcome is PASS with complete evidence when a Change was found, and UNKNOWN (incomplete evidence, exit 2) when none was, because nothing was observed. It reads files only, and a consumer's Observer and Judge decide what the facts mean.
