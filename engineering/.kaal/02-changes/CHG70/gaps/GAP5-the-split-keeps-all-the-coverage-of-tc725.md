---
id: GAP5
guid: c68d0977-8fd8-417e-ad8b-25c08e27d3c7
---

# GAP5 - the split keeps all the coverage of TC725

**Current (main):** TC725 is one Case over the whole judge result, so the known failing obligation (the workflows of the capabilities) and every other obligation of STD1 are one verdict.

**Target:** one function `scopeOf(finding, result)` (`engineering/13-source/github/workflows/judge-scope.ts`) assigns every finding of the judge to exactly one of two scopes: *capability* (a finding with a `capability`, or about the wired workflow of a capability the judge lists) and *engineering* (everything else, so an unattributable finding is never dropped: the strict scope is the default). TC725 judges the *engineering* scope and the D1 Case the *capability* scope; both read the same judge result. The two scopes are a partition: no finding is in both, none is in neither, so a new violation anywhere is in one of the two Cases. The split removes no obligation: each is checked, only grouped.

A declaration only: no status and no Test Case pointer.
