---
id: REQ4
guid: 739f3c9e-5b9e-48da-85df-cf9c6225789f
---

Missing evidence is UNKNOWN, never a pass. A tree with no declaration at all, and a `guards.json` that cannot be read or is invalid, are UNKNOWN with a reason and a non-zero exit. A folder without a declaration among declaring folders is not UNKNOWN: it declares nothing.

**Verified by:** Fixture trees: empty tree, invalid `guards.json`, and a tree where only one of two folders declares a guard.
