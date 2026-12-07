---
id: check
guid: cddbee12-ab94-4ed4-8c25-e58c4103cd66
---

The documented public check, shipped in `dist` and importable by a consumer: `check(pkg?: string): Fact[]`. Without an argument it reads the package named by `KAAL_CHANGES_TARGET`.

A `Fact` is `{ rule, element, found, expected }`: `rule` is the requirement id (`REQ4` to `REQ7`), `element` is the path of the element inside the package, `found` is what the check read (an id, a folder, a missing value) and `expected` is what the rule states. An element that conforms yields no fact where `found` differs from `expected`; one that does not conform yields such a fact. The check returns no verdict field, no status and no count of passes. It reads files and never runs Git, GitHub or a Case.

**Places:** REQ8, and the rule facts of REQ4 to REQ7
