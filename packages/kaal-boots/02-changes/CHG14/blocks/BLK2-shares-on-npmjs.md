---
id: BLK2
guid: 3309bf4e-3a1e-477d-bd6a-19aa658f4f87
---

# BLK2 - SHARES rc.0 is published

**Need:** `@kaihacksai/kaal-shares@0.0.1-rc.0` is published on npmjs, and BOOTS depends on that published version. Standing rule (Owner, 10 Dec): any publication is hard-blocked while a HOSTS or SHARES dependency is not on npmjs, whichever KAAL package it is, and a bundled or vendored tarball does not count. The dependency BOOTS carries inside its Skill is therefore the npmjs one, never a local tarball (`file:` or `vendor/`).

**Role:** SHARES (Owner publication)

**Kind:** product

**Blocks:** CHG14 (rc.0)

**Evidence today:** BOOTS still depends on SHARES through a vendored tarball today, so even a published SHARES leaves this block open until the dependency is switched. SHARES rc.0 has a release record on main (#4612); observable evidence of the publication and its Confirm is not passed in: UNKNOWN.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
