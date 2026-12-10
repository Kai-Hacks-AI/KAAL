---
id: check
guid: cddbee12-ab94-4ed4-8c25-e58c4103cd66
---

The documented public check, shipped in `dist` and importable by a consumer: `check(pkg?: string): Fact[]`. Without an argument it reads the package named by `KAAL_CHANGES_TARGET`.

A `Fact` is `{ rule, element, found, expected }`: `rule` is the requirement id (`REQ4` to `REQ7`), `element` is the path of the element inside the package, `found` is what the check read (an id, a folder, a missing value) and `expected` is what the rule states. An element that conforms yields no fact where `found` differs from `expected`; one that does not conform yields such a fact. The check returns no verdict field, no status and no count of passes. It reads files and never runs Git, GitHub or a Case.

Cross planning is negotiation (REQ19). A Block may name with `gap: <guid>` a Gap of another package: the check reports it as a fact with rule `REQ19` whose `element` is the path of the Block and whose `found` equals `expected` ("foreign Gap guid <guid> referenced by a Block"). A guid in the `verifies` of any Test Case that is not an element of the package is a fact with rule `REQ19` as well, with `found` "guid outside the package <guid>" and `expected` "a guid of this package": no Test Case reaches into another package. Each fact carries the guid exactly as written, so a consumer can read the declared reference; it is never resolved.

**Places:** REQ8, REQ19, and the rule facts of REQ4 to REQ7
