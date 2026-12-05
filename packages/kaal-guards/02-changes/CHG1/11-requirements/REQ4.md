---
id: REQ4
guid: 739f3c9e-5b9e-48da-85df-cf9c6225789f
---

Missing evidence is UNKNOWN, never a pass: the result is a completed execution whose evidence outcome is UNKNOWN, with a diagnostic naming why, and the SHARES exit code for it. A tree with no declaration at all, a requested subject that no declaration assigns a safeguard to (the declared subjects are listed in `detail` as facts), and a `guards.json` that cannot be read or is invalid, are each UNKNOWN. A folder without a declaration among declaring folders is not UNKNOWN: it declares nothing.

**Verified by:** fixture trees: empty tree, unknown subject, invalid `guards.json`, and a tree where only one of two folders declares a safeguard.
