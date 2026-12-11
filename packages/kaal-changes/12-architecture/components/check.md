---
id: check
guid: cddbee12-ab94-4ed4-8c25-e58c4103cd66
---

The documented public check, shipped in `dist` and importable by a consumer: `check(pkg?: string): Fact[]`. Without an argument it reads the package named by `KAAL_CHANGES_TARGET`.

A `Fact` is `{ rule, element, found, expected }`: `rule` is the requirement id (`REQ4` to `REQ7`), `element` is the path of the element inside the package, `found` is what the check read (an id, a folder, a missing value) and `expected` is what the rule states. An element that conforms yields no fact where `found` differs from `expected`; one that does not conform yields such a fact. The check returns no verdict field, no status and no count of passes. It reads files and never runs Git, GitHub or a Case.

A guid in the `verifies` of a Test Case that is not an element of the package is a fact with rule `REQ19`, with `found` "guid outside the package <guid>" and `expected` "a guid of this package": no Test Case reaches into another package. The fact carries the guid exactly as written; it is never resolved. A guid in `verifies` that is the guid of a Change of the package (its record `change.md`, or the `plan.md` of a legacy Change without a record, which carries the Change's identity) is a fact with rule `REQ19` too, with `found` "Change <guid> as a verification target" and `expected` "a Gap of this package". The guid of a Plan with an identity of its own (the `plan.md` of a Change that has a record) is no Change and yields no fact. The check knows nothing of Plans or Blocks beyond that distinction.

**Places:** REQ8, REQ19, and the rule facts of REQ4 to REQ7
