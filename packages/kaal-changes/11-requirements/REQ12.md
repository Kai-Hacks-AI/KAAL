---
id: REQ12
guid: 95f618e8-1fab-486a-abeb-c6e27285092b
---

`kaal-changes verify self` runs the Cases the package ships against its installed copy, with plain `node --test`, the same invocation every KAAL package has for its self test. It exits 0 PASS when every shipped Case passed, 1 FAIL when one failed, 2 UNKNOWN when no shipped Case was found or ran (never PASS), and 3 for a wrong invocation, and reports the counts. A release block of the repository is not shipped and not part of it.
