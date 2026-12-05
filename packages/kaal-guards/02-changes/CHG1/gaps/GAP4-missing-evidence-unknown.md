---
id: GAP4
guid: 0babe194-46f9-40e0-8c3a-f45909aecc39
targets: [739f3c9e-5b9e-48da-85df-cf9c6225789f]
---

# GAP4 - missing evidence is unknown

**Targets:** REQ4

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** Missing evidence is UNKNOWN, never a pass: the result is a completed execution whose evidence outcome is UNKNOWN, with a diagnostic naming why, and the SHARES exit code for it. A tree with no declaration at all, a requested subject that no declaration assigns a safeguard to (the declared subjects are listed in `detail` as facts), and a `guards.json` that cannot be read or is invalid, are each UNKNOWN. A folder without a declaration among declaring folders is not UNKNOWN: it declares nothing.
