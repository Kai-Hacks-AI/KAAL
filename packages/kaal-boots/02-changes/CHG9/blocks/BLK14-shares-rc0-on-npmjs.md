---
id: BLK14
guid: 21995e2f-0fdb-4ddc-8ba5-943a9c70dcae
---

# BLK14 - SHARES rc.0 is on npmjs

**Need:** `@kaihacksai/kaal-shares@0.0.1-rc.0` is published and confirmed on npmjs with a delivered Skill, so BOOTS can depend on it as an ordinary dependency (`dependencies`, no `bundleDependencies`, no vendored tarball).

**Why:** BOOTS rc.0 consumes the SHARES command contract. The Owner decided (7 Dec) that it is a normal dependency on the published package, not a bundled copy.

**Role:** SHARES (published through PACKAGES Ship and Confirm)

**Kind:** product

**Blocks:** CHG9

**Evidence today:** None: no Case reads a Confirm of the SHARES release, so the guid list is empty and the block is UNKNOWN. Today BOOTS bundles a verified local tarball (CHG8, `vendor/`), which is the pattern this block replaces once SHARES is published.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
