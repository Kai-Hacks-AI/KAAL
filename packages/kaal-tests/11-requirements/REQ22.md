---
id: REQ22
guid: 97943f2a-3a6a-4817-b89b-c3c095ebf2e3
---

`kaal-tests verify self` runs the Case the Skill ships against the deployed Skill alone, with plain `node --test` and no source tree. It exits 0 (PASS) when the shipped Case passed, 1 (FAIL) when it failed, 2 (UNKNOWN) when no shipped Case was found or ran (never PASS), and 3 (ERROR) for a wrong invocation, and prints one `kaal-shares/result@1` result with the counts. `self` is reserved: it is never read as a guid or a directory. The command observes only what happened; it does not say what a result means for a Change, Release or product.
