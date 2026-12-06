---
id: BUG2
guid: d98dbf90-3771-4fe3-b6b6-25e2c77afcc1
---

# BUG2 - the root lock resolves minimatch inside an advisory range

**Source:** Dependabot alert #10 (low, transitive, `package-lock.json`): minimatch "Proto Key Bypasses Cache-Key Weighting in minimatch's Shared Matcher Cache". Vulnerable `>= 11.0.6, <= 11.0.9`, first patched 11.0.10. Main resolves 11.0.9 (via glob 14).

**Current (main):** `package-lock.json` holds a `minimatch` entry inside the advisory range (advisory data in `advisory.json`).

**Target:** No `minimatch` entry of `package-lock.json` is inside a range of `advisory.json`.

**Declared elements (the only solution elements a hotfix for this Defect may change):** `package-lock.json`. No manifest, no Case, no delivery path.

**Known red:** `known-red.json` lists the Cases that are RED on main on purpose while this Defect is open. A hotfix removes its entry; entries may only be removed, never added.

Interim plain-file format (Engineering, training ground): the format is to be supplied by kaal-detects once the gap is shown. A declaration only: no status.
