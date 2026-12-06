---
id: BUG1
guid: d80735ad-6d4c-4f99-a645-429fd6a90d54
---

# BUG1 - kaal-hosting and the root lock resolve cross-spawn inside advisory ranges

**Source:** Dependabot alerts #5 and #6 (critical), #7 and #8 (high), #9 and #11 (high): cross-spawn command and argument injection on Windows. Each advisory has a direct alert (`packages/kaal-hosting/package.json`) and a transitive alert (`package-lock.json`). Ranges and first patched versions are in `advisory.json`; the newest patch is 7.1.1. Main pins `7.0.6` exactly in kaal-hosting and the lock resolves the same single version.

**Current (main):** the declared cross-spawn of kaal-hosting and every `cross-spawn` entry of `package-lock.json` are inside an advisory range.

**Target:** neither is inside any range of `advisory.json`.

**Declared elements (triage, Kai 12-06: whatever must change to close surfaces here; a hotfix for this Defect may change only these):**
- `packages/kaal-hosting/package.json` (the exact pin)
- `package-lock.json`
- the Case that asserts the vulnerable pin and so must follow it: `hosting/T174` (`packages/kaal-hosting/04-test/engineering-check/publisher/dependency-successors.test.mjs`), by its one literal `"cross-spawn": "7.0.6"`. (`hosting/T83` carries the same literal but is superseded by T174, skipped by `test:publisher` and already RED on main for an unrelated reason, four dependencies against the real five: it is not part of this Defect and stays untouched.)
- the requirement text that states the same exact version: `hosting/F15` (`packages/kaal-hosting/02-requirements/functional/requirements.md`, its one phrase "`cross-spawn` 7.0.6"). Surfaced while preparing the fix: the vulnerable pin is also stated as a requirement, so closing the Defect changes one requirement literal too.
No other Case, no other requirement text, no Change, no delivery path.

**Known red:** `known-red.json` lists the Cases RED on main on purpose while this Defect is open. A hotfix removes its entry; entries may only be removed, never added.

Interim plain-file format (Engineering, training ground), to be supplied by kaal-detects once the gap is shown. A declaration only: no status.
