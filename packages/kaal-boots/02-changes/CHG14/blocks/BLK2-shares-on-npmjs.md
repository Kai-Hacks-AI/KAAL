---
id: BLK2
guid: 3309bf4e-3a1e-477d-bd6a-19aa658f4f87
---

# BLK2 - SHARES rc.0 is published

**Need:** `@kaihacksai/kaal-shares@0.0.1-rc.0` is published on npmjs, and BOOTS depends on that published version. Standing rule (Owner, 10 Dec): any publication is hard-blocked while a HOSTS or SHARES dependency is not on npmjs, whichever KAAL package it is, and a bundled or vendored tarball does not count. The dependency BOOTS carries inside its Skill is therefore the npmjs one, never a local tarball (`file:` or `vendor/`).

**Role:** SHARES (Owner publication)

**Kind:** product

**Blocks:** CHG14 (rc.0)

**Evidence today:** `@kaihacksai/kaal-shares@0.0.1-rc.0` is on npmjs (`latest` and `next`, observed with `npm view` on 10 Dec); an Observer report is not passed in, so the block stays UNKNOWN as a Case. The manifest already names the plain version `0.0.1-rc.0` and PACKAGES bundles it into the Skill, but the lockfile still resolves it to the vendored tarball (`vendor/`). The DO relocks it from npmjs and removes `vendor/`; until then the dependency does not count.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
