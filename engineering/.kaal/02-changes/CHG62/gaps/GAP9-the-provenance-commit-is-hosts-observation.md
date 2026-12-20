---
id: GAP9
guid: cdbd3bd8-6665-488f-bd0d-331792bf22ee
---

# GAP9 - the provenance commit is HOSTS' observation, and Confirm does not resolve the relation itself

**Current (collector):** Confirm sets the provenance commit P to empty, as a placeholder "until HOSTS supplies it". The `# tag-confirm-begin` block then resolves the relation in workflow code: `git merge-base --is-ancestor M P` and `git diff M P -- <package>`.

**Target:** P comes only from HOSTS' `observeProvenance` (REQ22, CHG26, with `source` from CHG28). It is called with the name, version and tarball integrity of the original Ship receipt, and with the verifier the composition supplies. P is the `source.commit` of an attestation that is `bound: true` and `authentic: true`. Confirm establishes the relation by comparing two recorded facts, not by resolving git:

- P must equal D, the dispatch commit recorded in the staging run's `stage.json` (`dispatchedRevision`).
- M's relation to D (D descends from or equals M, and the package is unchanged apart from `02-releases`) is the verdict of the existing guard, which ran in that same staging run at D. Confirm already accepts only a successful staging run of this workflow on main, and in that run the guard, the release tag and the tag protection checks all passed. It is not resolved again.

The verdicts:
- **FAIL:** P differs from D (naming M, D and P), or the attestation is `authentic: false` or not bound to the receipt's integrity.
- **UNKNOWN:** no attestation; `authentic: null` (no verifier, or it could not judge); no `source.commit`; or HOSTS' observation cannot be obtained.

Neither is ever PASS, and both reach the overall verdict through GAP7.

A declaration only: no status and no Test Case pointer.
